import os
import logging
from pypdf import PdfReader

logger = logging.getLogger(__name__)


# ── PDF Text Extraction ───────────────────────────────────────────
def extract_text_from_pdf(file_path: str) -> str:

    # 1. Validate file exists
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"PDF not found at path: {file_path}")

    # 2. Validate extension
    if not file_path.lower().endswith(".pdf"):
        raise ValueError(f"File is not a PDF: {file_path}")

    # 3. Validate file size (max 20MB)
    size_mb = os.path.getsize(file_path) / (1024 * 1024)
    if size_mb > 20:
        raise ValueError(f"PDF exceeds 20MB limit ({size_mb:.1f}MB)")

    try:
        reader = PdfReader(file_path)

        # 4. Validate PDF has pages
        if len(reader.pages) == 0:
            raise ValueError("PDF has no pages")

        # 5. Extract text page by page
        pages_text = []
        failed_pages = []

        for i, page in enumerate(reader.pages):
            try:
                extracted = page.extract_text()
                if extracted and extracted.strip():
                    pages_text.append(extracted.strip())
                else:
                    failed_pages.append(i + 1)
            except Exception as e:
                logger.warning(f"Failed to extract page {i + 1}: {e}")
                failed_pages.append(i + 1)

        if failed_pages:
            logger.warning(f"Could not extract text from pages: {failed_pages}")

        # 6. Validate we got something
        if not pages_text:
            raise ValueError(
                "No extractable text found. PDF may be scanned/image-based."
            )

        full_text = "\n\n".join(pages_text)

        logger.info(
            f"Extracted {len(full_text)} chars from "
            f"{len(pages_text)}/{len(reader.pages)} pages — {file_path}"
        )

        return full_text

    except ValueError:
        raise
    except Exception as e:
        logger.error(f"PDF extraction failed for {file_path}: {e}")
        raise RuntimeError(f"PDF extraction failed: {str(e)}")


# ── Metadata Extraction ───────────────────────────────────────────
def get_pdf_metadata(file_path: str) -> dict:

    if not os.path.exists(file_path):
        raise FileNotFoundError(f"PDF not found: {file_path}")

    try:
        reader   = PdfReader(file_path)
        metadata = reader.metadata or {}
        size_mb  = os.path.getsize(file_path) / (1024 * 1024)

        return {
            "total_pages": len(reader.pages),
            "size_mb":     round(size_mb, 2),
            "title":       metadata.get("/Title", "Unknown"),
            "author":      metadata.get("/Author", "Unknown"),
            "is_encrypted": reader.is_encrypted,
        }

    except Exception as e:
        raise RuntimeError(f"Failed to read PDF metadata: {str(e)}")