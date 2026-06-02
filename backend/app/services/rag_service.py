import logging
from typing import Optional

import chromadb
from chromadb.config import Settings

from sentence_transformers import (
    SentenceTransformer
)

from langchain_text_splitters import (
    RecursiveCharacterTextSplitter
)

logger = logging.getLogger(__name__)


# ── ChromaDB Client ──────────────────────────────────────────────
chroma_client = chromadb.PersistentClient(

    path="./chroma_db",

    settings=Settings(
        anonymized_telemetry=False
    ),
)

collection = chroma_client.get_or_create_collection(

    name="study_materials",

    metadata={
        "hnsw:space": "cosine"
    },
)


# ── Embedding Model (Lazy Loaded) ────────────────────────────────
_embedding_model: Optional[
    SentenceTransformer
] = None


def get_embedding_model() -> SentenceTransformer:

    global _embedding_model

    if _embedding_model is None:

        logger.info(
            "Loading embedding model..."
        )

        _embedding_model = SentenceTransformer(
            "all-MiniLM-L6-v2"
        )

        logger.info(
            "Embedding model loaded successfully"
        )

    return _embedding_model


# ── Chunk Text ───────────────────────────────────────────────────
def chunk_text(
    text: str
) -> list[str]:

    if not text or not text.strip():

        raise ValueError(
            "Cannot chunk empty text"
        )

    splitter = RecursiveCharacterTextSplitter(

        chunk_size=500,

        chunk_overlap=100,

        length_function=len,

        separators=[
            "\n\n",
            "\n",
            ".",
            " ",
            "",
        ],
    )

    chunks = splitter.split_text(
        text
    )

    # ── Remove Tiny Noise Chunks ──────────────
    chunks = [

        chunk.strip()

        for chunk in chunks

        if len(chunk.strip()) > 30
    ]

    logger.info(
        f"Text split into {len(chunks)} chunks"
    )

    return chunks


# ── Store Embeddings ─────────────────────────────────────────────
def store_document_chunks(

    chunks: list[str],

    document_id: str,

    metadata: Optional[dict] = None,

) -> int:

    if not chunks:

        raise ValueError(
            "No chunks to store"
        )

    model = get_embedding_model()

    embeddings = model.encode(

        chunks,

        show_progress_bar=False

    ).tolist()

    ids = [

        f"{document_id}_chunk_{i}"

        for i in range(len(chunks))
    ]

    # ── Metadata Per Chunk ────────────────────
    base_meta = metadata or {}

    metadatas = [

        {
            **base_meta,

            "chunk_index": i,

            "document_id": document_id,
        }

        for i in range(len(chunks))
    ]

    # ── Upsert Chunks ─────────────────────────
    collection.upsert(

        documents=chunks,

        embeddings=embeddings,

        ids=ids,

        metadatas=metadatas,
    )

    logger.info(
        f"Stored {len(chunks)} chunks "
        f"for document: {document_id}"
    )

    return len(chunks)


# ── Retrieve Relevant Chunks ────────────────────────────────────
def retrieve_relevant_chunks(

    query: str,

    top_k: int = 5,

    document_id: Optional[str] = None,

    metadata_user_id: Optional[str] = None,

) -> list[str]:

    if not query or not query.strip():

        raise ValueError(
            "Query cannot be empty"
        )

    model = get_embedding_model()

    query_embedding = model.encode(
        query
    ).tolist()

    # ── Metadata Filter ───────────────────────
    where = {}

    if document_id:
        where["document_id"] = document_id

    if metadata_user_id:
        where["user_id"] = metadata_user_id

    if not where:
        where = None

    # ── Empty Collection Protection ───────────
    total_chunks = collection.count()

    if total_chunks == 0:
        return []

    # ── Query ChromaDB ────────────────────────
    results = collection.query(

        query_embeddings=[query_embedding],

        n_results=min(
            top_k,
            total_chunks
        ),

        where=where,

        include=[
            "documents",
            "distances",
            "metadatas",
        ],
    )

    chunks = results["documents"][0]

    distances = results["distances"][0]

    # ── Relevance Filtering ───────────────────
    filtered = [

        chunk

        for chunk, dist in zip(
            chunks,
            distances
        )

        if dist < 0.75
    ]

    if not filtered and chunks:
        logger.warning(
            "No chunks passed the relevance threshold; falling back to the top %s chunks",
            min(top_k, len(chunks)),
        )
        filtered = chunks[: min(top_k, len(chunks))]

    logger.info(
        f"Retrieved {len(filtered)}/{len(chunks)} "
        f"relevant chunks for query: "
        f"'{query[:60]}...'"
    )

    return filtered


# ── Delete Document Chunks ───────────────────────────────────────
def delete_document_chunks(
    document_id: str
) -> None:

    results = collection.get(
        where={
            "document_id": document_id
        }
    )

    if not results["ids"]:

        logger.warning(
            f"No chunks found for document: "
            f"{document_id}"
        )

        return

    collection.delete(
        ids=results["ids"]
    )

    logger.info(
        f"Deleted {len(results['ids'])} chunks "
        f"for document: {document_id}"
    )


# ── Collection Stats ─────────────────────────────────────────────
def get_collection_stats() -> dict:

    return {

        "total_chunks": collection.count(),

        "collection": collection.name,
    }