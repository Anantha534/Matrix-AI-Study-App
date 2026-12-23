import logging
import threading
import time
from collections import OrderedDict
from typing import Optional

logger = logging.getLogger(__name__)

# ── Thread-Safe Lazy ChromaDB Client & Collection ────────────────
_chroma_lock = threading.Lock()
_chroma_client = None
_collection = None

# ── Thread-Safe Lazy Embedding Model ──────────────────────────────
_model_lock = threading.Lock()
_embedding_model = None

# ── Bounded Query Embedding Cache (prevents repeated CPU encoding) ─
_QUERY_CACHE_MAX = 128
_query_cache_lock = threading.Lock()
_query_embedding_cache: OrderedDict[str, list[float]] = OrderedDict()


def _get_collection():
    global _chroma_client, _collection

    if _collection is None:
        with _chroma_lock:
            if _collection is None:
                start = time.perf_counter()
                import chromadb
                from chromadb.config import Settings

                _chroma_client = chromadb.PersistentClient(
                    path="./chroma_db",
                    settings=Settings(anonymized_telemetry=False),
                )
                _collection = _chroma_client.get_or_create_collection(
                    name="study_materials",
                    metadata={"hnsw:space": "cosine"},
                )
                logger.info(
                    "rag.chroma_init | elapsed_ms=%.1f",
                    (time.perf_counter() - start) * 1000,
                )

    return _collection


def get_embedding_model():
    global _embedding_model

    if _embedding_model is None:
        with _model_lock:
            if _embedding_model is None:
                start = time.perf_counter()
                from sentence_transformers import SentenceTransformer

                logger.info("rag.embedding_model_loading")
                _embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
                logger.info(
                    "rag.embedding_model_loaded | elapsed_ms=%.1f",
                    (time.perf_counter() - start) * 1000,
                )

    return _embedding_model


def _encode_query_cached(query: str) -> tuple[list[float], bool, float]:
    """Encode a query string with a small thread-safe LRU cache.

    Returns (embedding, cache_hit, elapsed_ms).
    """
    cache_key = " ".join(query.strip().lower().split())
    start = time.perf_counter()

    with _query_cache_lock:
        cached = _query_embedding_cache.get(cache_key)
        if cached is not None:
            _query_embedding_cache.move_to_end(cache_key)
            return cached, True, (time.perf_counter() - start) * 1000

    model = get_embedding_model()
    embedding = model.encode(query, show_progress_bar=False).tolist()

    with _query_cache_lock:
        _query_embedding_cache[cache_key] = embedding
        _query_embedding_cache.move_to_end(cache_key)
        while len(_query_embedding_cache) > _QUERY_CACHE_MAX:
            _query_embedding_cache.popitem(last=False)

    return embedding, False, (time.perf_counter() - start) * 1000


# ── Chunk Text ────────────────────────────────────────────────────
def chunk_text(text: str) -> list[str]:
    if not text or not text.strip():
        raise ValueError("Cannot chunk empty text")

    from langchain_text_splitters import RecursiveCharacterTextSplitter

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=100,
        length_function=len,
        separators=["\n\n", "\n", ".", " ", ""],
    )

    chunks = [chunk.strip() for chunk in splitter.split_text(text) if len(chunk.strip()) > 30]
    logger.info("rag.chunk_text | chunks=%d | input_chars=%d", len(chunks), len(text))
    return chunks


# ── Store Embeddings ──────────────────────────────────────────────
def store_document_chunks(
    chunks: list[str],
    document_id: str,
    metadata: Optional[dict] = None,
) -> int:
    if not chunks:
        raise ValueError("No chunks to store")

    start = time.perf_counter()
    collection = _get_collection()
    model = get_embedding_model()
    embed_start = time.perf_counter()
    embeddings = model.encode(chunks, batch_size=32, show_progress_bar=False).tolist()
    embed_ms = (time.perf_counter() - embed_start) * 1000

    ids = [f"{document_id}_chunk_{i}" for i in range(len(chunks))]
    base_meta = metadata or {}
    metadatas = [
        {**base_meta, "chunk_index": i, "document_id": document_id}
        for i in range(len(chunks))
    ]

    collection.upsert(
        documents=chunks,
        embeddings=embeddings,
        ids=ids,
        metadatas=metadatas,
    )

    logger.info(
        "rag.store_chunks | chunks=%d | embed_ms=%.1f | total_ms=%.1f",
        len(chunks),
        embed_ms,
        (time.perf_counter() - start) * 1000,
    )
    return len(chunks)


# ── Build Metadata Filter ─────────────────────────────────────────
def _build_where_filter(
    document_id: Optional[str] = None,
    metadata_user_id: Optional[str] = None,
) -> Optional[dict]:
    conditions = []
    if document_id:
        conditions.append({"document_id": document_id})
    if metadata_user_id:
        conditions.append({"user_id": metadata_user_id})

    if not conditions:
        return None
    if len(conditions) == 1:
        return conditions[0]
    return {"$and": conditions}


# ── Retrieve Relevant Chunks ──────────────────────────────────────
def retrieve_relevant_chunks(
    query: str,
    top_k: int = 5,
    document_id: Optional[str] = None,
    metadata_user_id: Optional[str] = None,
) -> list[str]:
    if not query or not query.strip():
        raise ValueError("Query cannot be empty")

    total_start = time.perf_counter()
    collection = _get_collection()
    total_chunks = collection.count()
    if total_chunks == 0:
        logger.info("rag.retrieve_skipped | reason=empty_collection | elapsed_ms=%.1f", (time.perf_counter() - total_start) * 1000)
        return []

    where = _build_where_filter(document_id, metadata_user_id)

    # Avoid loading/running the embedding model if the scoped filter has zero chunks
    if where is not None:
        probe = collection.get(where=where, limit=1, include=[])
        if not probe.get("ids"):
            logger.info(
                "rag.retrieve_skipped | reason=no_matching_chunks | has_doc=%s | elapsed_ms=%.1f",
                bool(document_id),
                (time.perf_counter() - total_start) * 1000,
            )
            return []

    query_embedding, cache_hit, embed_ms = _encode_query_cached(query)

    query_start = time.perf_counter()
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, total_chunks),
        where=where,
        include=["documents", "distances"],
    )
    query_ms = (time.perf_counter() - query_start) * 1000

    chunks = (results.get("documents") or [[]])[0]
    distances = (results.get("distances") or [[]])[0]

    filtered = [chunk for chunk, dist in zip(chunks, distances) if dist < 0.75]
    if not filtered and chunks:
        filtered = chunks[: min(top_k, len(chunks))]

    logger.info(
        "rag.retrieve | returned=%d | candidate=%d | cache_hit=%s | embed_ms=%.1f | query_ms=%.1f | total_ms=%.1f",
        len(filtered),
        len(chunks),
        cache_hit,
        embed_ms,
        query_ms,
        (time.perf_counter() - total_start) * 1000,
    )
    return filtered


# ── Get Ordered Document Chunks (for Notes / Quizzes) ─────────────
def get_document_chunks(
    document_id: Optional[str] = None,
    metadata_user_id: Optional[str] = None,
    limit: int = 20,
) -> list[str]:
    start = time.perf_counter()
    collection = _get_collection()
    if collection.count() == 0:
        return []

    where = _build_where_filter(document_id, metadata_user_id)
    results = collection.get(
        where=where,
        include=["documents", "metadatas"],
    )

    documents = results.get("documents") or []
    metadatas = results.get("metadatas") or []

    paired = list(zip(documents, metadatas))
    paired.sort(key=lambda item: (item[1] or {}).get("chunk_index", 0))
    selected = [doc for doc, _ in paired[:limit]]
    logger.info(
        "rag.get_document_chunks | returned=%d | total_matched=%d | elapsed_ms=%.1f",
        len(selected),
        len(paired),
        (time.perf_counter() - start) * 1000,
    )
    return selected


# ── Delete Document Chunks ────────────────────────────────────────
def delete_document_chunks(document_id: str) -> None:
    collection = _get_collection()
    results = collection.get(where={"document_id": document_id})

    if not results["ids"]:
        logger.warning("rag.delete_chunks | reason=none_found")
        return

    collection.delete(ids=results["ids"])
    logger.info("rag.delete_chunks | deleted=%d", len(results["ids"]))


# ── Collection Stats ──────────────────────────────────────────────
def get_collection_stats() -> dict:
    collection = _get_collection()
    return {
        "total_chunks": collection.count(),
        "collection": collection.name,
    }
