import logging
from typing import Optional

logger = logging.getLogger(__name__)


# ── Lazy ChromaDB Client & Collection ─────────────────────────────
_chroma_client = None
_collection = None


def _get_collection():
    global _chroma_client, _collection

    if _collection is None:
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

    return _collection


# ── Embedding Model (Lazy Loaded) ─────────────────────────────────
_embedding_model = None


def get_embedding_model():
    global _embedding_model

    if _embedding_model is None:
        from sentence_transformers import SentenceTransformer

        logger.info("Loading embedding model...")
        _embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
        logger.info("Embedding model loaded successfully")

    return _embedding_model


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
    logger.info("Text split into %d chunks", len(chunks))
    return chunks


# ── Store Embeddings ──────────────────────────────────────────────
def store_document_chunks(
    chunks: list[str],
    document_id: str,
    metadata: Optional[dict] = None,
) -> int:
    if not chunks:
        raise ValueError("No chunks to store")

    collection = _get_collection()
    model = get_embedding_model()
    embeddings = model.encode(chunks, show_progress_bar=False).tolist()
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

    logger.info("Stored %d chunks for document: %s", len(chunks), document_id)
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

    collection = _get_collection()
    total_chunks = collection.count()
    if total_chunks == 0:
        return []

    model = get_embedding_model()
    query_embedding = model.encode(query).tolist()
    where = _build_where_filter(document_id, metadata_user_id)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, total_chunks),
        where=where,
        include=["documents", "distances", "metadatas"],
    )

    chunks = results["documents"][0]
    distances = results["distances"][0]

    filtered = [chunk for chunk, dist in zip(chunks, distances) if dist < 0.75]
    if not filtered and chunks:
        logger.warning(
            "No chunks passed the relevance threshold; falling back to top %s chunks",
            min(top_k, len(chunks)),
        )
        filtered = chunks[: min(top_k, len(chunks))]

    logger.info("Retrieved %d/%d relevant chunks for query: '%s...'", len(filtered), len(chunks), query[:60])
    return filtered


# ── Get Ordered Document Chunks (for Notes / Quizzes) ─────────────
def get_document_chunks(
    document_id: Optional[str] = None,
    metadata_user_id: Optional[str] = None,
    limit: int = 20,
) -> list[str]:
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
    return [doc for doc, _ in paired[:limit]]


# ── Delete Document Chunks ────────────────────────────────────────
def delete_document_chunks(document_id: str) -> None:
    collection = _get_collection()
    results = collection.get(where={"document_id": document_id})

    if not results["ids"]:
        logger.warning("No chunks found for document: %s", document_id)
        return

    collection.delete(ids=results["ids"])
    logger.info("Deleted %d chunks for document: %s", len(results["ids"]), document_id)


# ── Collection Stats ──────────────────────────────────────────────
def get_collection_stats() -> dict:
    collection = _get_collection()
    return {
        "total_chunks": collection.count(),
        "collection": collection.name,
    }
