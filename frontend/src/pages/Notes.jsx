import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import API, { AI_GENERATION_TIMEOUT_MS, getApiErrorMessage } from "../services/api";

function parseFlashcard(card) {
  if (typeof card !== "string") return { question: String(card), answer: "" };
  const parts = card.split("|");
  if (parts.length >= 2) {
    return {
      question: parts[0].replace(/^Q:\s*/i, "").trim(),
      answer: parts.slice(1).join("|").replace(/^A:\s*/i, "").trim(),
    };
  }
  return { question: card.trim(), answer: "" };
}

export default function Notes() {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Summary");
  const [topic, setTopic] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [notesByDoc, setNotesByDoc] = useState({});
  const [flippedCards, setFlippedCards] = useState({});
  const abortControllerRef = useRef(null);

  useEffect(() => {
    fetchDocuments();
    return () => abortControllerRef.current?.abort();
  }, []);

  const getDocKey = (doc) => doc?.document_id || doc?.id;

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await API.get("/documents/");
      const docs = response.data.documents || [];
      setDocuments(docs);
      if (docs.length > 0) {
        setSelectedDoc((prev) => prev || docs[0]);
      }
    } catch (err) {
      console.error("Failed to fetch documents:", err);
      setError(err.response?.data?.detail || "Failed to load your documents.");
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (docId) => {
    try {
      await API.delete(`/documents/${docId}`);
      setDocuments((prev) => prev.filter((d) => getDocKey(d) !== docId));
      setSelectedDoc(null);
      setError("");
    } catch (err) {
      console.error("Failed to delete document:", err);
      setError(err.response?.data?.detail || "Failed to delete document.");
    }
  };

  const handleGenerateNotes = async () => {
    if (!selectedDoc || generating) return;
    const docId = getDocKey(selectedDoc);
    setGenerating(true);
    setError("");
    setFlippedCards({});

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const payload = { document_id: docId };
      if (topic.trim()) payload.topic = topic.trim();

      const response = await API.post("/notes/generate", payload, {
        timeout: AI_GENERATION_TIMEOUT_MS,
        signal: controller.signal,
      });
      setNotesByDoc((prev) => ({
        ...prev,
        [docId]: {
          summary: response.data.summary || "",
          flashcards: response.data.flashcards || [],
        },
      }));
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        console.error("Notes generation error:", err);
        setError(getApiErrorMessage(err, "Failed to generate smart notes."));
      }
    } finally {
      abortControllerRef.current = null;
      setGenerating(false);
    }
  };

  const activeDocId = getDocKey(selectedDoc);
  const currentNotes = activeDocId ? notesByDoc[activeDocId] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        display: "grid",
        gridTemplateColumns: "350px 1fr",
        gap: "24px",
        minHeight: "100vh",
        padding: "32px",
        background: "radial-gradient(circle at 50% 50%, rgba(103,232,249,0.08), transparent 70%)",
      }}
    >
      {/* SIDEBAR - DOCUMENT LIST */}
      <div style={{
        background: "rgba(5, 8, 30, 0.6)",
        border: "1px solid rgba(103, 232, 249, 0.15)",
        borderRadius: "20px",
        padding: "24px",
        backdropFilter: "blur(10px)",
        height: "fit-content",
        position: "sticky",
        top: "32px",
      }}>
        <h2 style={{
          fontSize: "16px",
          fontWeight: "700",
          color: "#67E8F9",
          letterSpacing: "2px",
          margin: "0 0 20px",
        }}>
          YOUR DOCUMENTS
        </h2>

        <AnimatePresence>
          {loading ? (
            <div style={{ color: "#475569", fontSize: "14px", textAlign: "center", padding: "20px" }}>
              Loading...
            </div>
          ) : documents.length === 0 ? (
            <div style={{ color: "#475569", fontSize: "14px", textAlign: "center", padding: "20px" }}>
              No documents yet. Upload a PDF to get started!
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {documents.map((doc) => {
                const docKey = getDocKey(doc);
                const isSelected = activeDocId === docKey;
                return (
                  <motion.button
                    key={docKey}
                    whileHover={{ x: 4 }}
                    onClick={() => {
                      setSelectedDoc(doc);
                      setError("");
                    }}
                    style={{
                      padding: "14px 16px",
                      background: isSelected
                        ? "linear-gradient(135deg, #8B5CF6, #7C3AED)"
                        : "rgba(255, 255, 255, 0.05)",
                      border: isSelected
                        ? "1px solid rgba(139, 92, 246, 0.4)"
                        : "1px solid rgba(255, 255, 255, 0.08)",
                      borderRadius: "12px",
                      color: "white",
                      textAlign: "left",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                      transition: "all 0.2s",
                    }}
                  >
                    <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      📄 {doc.filename}
                    </div>
                    <div style={{ fontSize: "11px", color: isSelected ? "#E2E8F0" : "#64748B", marginTop: "4px" }}>
                      {doc.total_pages || doc.pages || 1} pages
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* MAIN CONTENT */}
      <div>
        {selectedDoc ? (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            key={activeDocId}
            style={{
              background: "rgba(5, 8, 30, 0.6)",
              border: "1px solid rgba(103, 232, 249, 0.15)",
              borderRadius: "20px",
              padding: "32px",
              backdropFilter: "blur(10px)",
            }}
          >
            {/* HEADER */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "24px", gap: "16px" }}>
              <div>
                <h1 style={{ fontSize: "28px", fontWeight: "900", margin: "0 0 8px", color: "#fff" }}>
                  {selectedDoc.filename}
                </h1>
                <p style={{ color: "#64748B", margin: 0, fontSize: "14px" }}>
                  {selectedDoc.total_pages || selectedDoc.pages || 1} pages
                  {selectedDoc.total_chunks ? ` • ${selectedDoc.total_chunks} indexed chunks` : ""}
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => deleteDocument(activeDocId)}
                style={{
                  padding: "10px 18px",
                  background: "rgba(239, 68, 68, 0.15)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  borderRadius: "10px",
                  color: "#FCA5A5",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                DELETE
              </motion.button>
            </div>

            {/* GENERATOR CONTROLS */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Optional focus topic (e.g., Chapter 2, Newton's Laws)..."
                style={{
                  flex: 1,
                  minWidth: "240px",
                  padding: "12px 16px",
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "10px",
                  color: "#fff",
                  fontSize: "14px",
                  outline: "none",
                }}
              />
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleGenerateNotes}
                disabled={generating}
                style={{
                  padding: "12px 24px",
                  background: generating
                    ? "rgba(139, 92, 246, 0.35)"
                    : "linear-gradient(90deg, #8B5CF6, #67E8F9)",
                  border: "none",
                  borderRadius: "10px",
                  color: generating ? "#94A3B8" : "#000",
                  fontSize: "14px",
                  fontWeight: "800",
                  cursor: generating ? "not-allowed" : "pointer",
                }}
              >
                {generating ? "Generating..." : "✨ Generate Smart Notes"}
              </motion.button>
            </div>

            {error && (
              <div style={{
                marginBottom: "20px",
                padding: "12px 16px",
                borderRadius: "10px",
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.35)",
                color: "#FCA5A5",
                fontSize: "14px",
              }}>
                {error}
              </div>
            )}

            {/* TABS */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "24px", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "12px" }}>
              {["Summary", "Flashcards"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: "8px 16px",
                    background: "transparent",
                    border: "none",
                    color: activeTab === tab ? "#67E8F9" : "#64748B",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                    borderBottom: activeTab === tab ? "2px solid #67E8F9" : "2px solid transparent",
                  }}
                >
                  {tab}
                  {tab === "Flashcards" && currentNotes?.flashcards?.length
                    ? ` (${currentNotes.flashcards.length})`
                    : ""}
                </button>
              ))}
            </div>

            {!currentNotes ? (
              <div style={{
                padding: "40px 24px",
                textAlign: "center",
                borderRadius: "14px",
                border: "1px dashed rgba(103, 232, 249, 0.2)",
                color: "#94A3B8",
              }}>
                Click <strong style={{ color: "#67E8F9" }}>Generate Smart Notes</strong> to synthesize a grounded summary and study flashcards from this PDF.
              </div>
            ) : activeTab === "Summary" ? (
              <div style={{ color: "#CBD5E1", lineHeight: "1.8", fontSize: "15px" }}>
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => <h2 style={{ color: "#67E8F9", marginTop: "20px" }}>{children}</h2>,
                    h2: ({ children }) => <h3 style={{ color: "#67E8F9", marginTop: "18px" }}>{children}</h3>,
                    h3: ({ children }) => <h4 style={{ color: "#C4B5FD", marginTop: "14px" }}>{children}</h4>,
                    strong: ({ children }) => <strong style={{ color: "#fff" }}>{children}</strong>,
                    code: ({ children }) => (
                      <code style={{
                        background: "rgba(0,0,0,0.4)",
                        padding: "2px 6px",
                        borderRadius: "4px",
                        color: "#A3E635",
                      }}>
                        {children}
                      </code>
                    ),
                  }}
                >
                  {currentNotes.summary}
                </ReactMarkdown>
              </div>
            ) : (
              <div>
                <p style={{ color: "#64748B", fontSize: "13px", marginTop: 0, marginBottom: "16px" }}>
                  Click any flashcard to flip between question and answer.
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" }}>
                  {currentNotes.flashcards.map((rawCard, i) => {
                    const card = parseFlashcard(rawCard);
                    const isFlipped = Boolean(flippedCards[i]);
                    return (
                      <motion.div
                        key={i}
                        whileHover={{ y: -4 }}
                        onClick={() => setFlippedCards((prev) => ({ ...prev, [i]: !prev[i] }))}
                        style={{
                          padding: "20px",
                          background: isFlipped ? "rgba(103, 232, 249, 0.12)" : "rgba(139, 92, 246, 0.12)",
                          border: isFlipped
                            ? "1px solid rgba(103, 232, 249, 0.35)"
                            : "1px solid rgba(139, 92, 246, 0.28)",
                          borderRadius: "12px",
                          cursor: "pointer",
                          minHeight: "120px",
                        }}
                      >
                        <div style={{
                          fontSize: "12px",
                          fontWeight: "700",
                          color: isFlipped ? "#67E8F9" : "#A78BFA",
                          marginBottom: "8px",
                          letterSpacing: "1px",
                        }}>
                          {isFlipped ? `ANSWER ${i + 1}` : `QUESTION ${i + 1}`}
                        </div>
                        <p style={{ fontSize: "14px", color: "#E2E8F0", margin: 0, lineHeight: "1.6" }}>
                          {isFlipped ? (card.answer || card.question) : card.question}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "600px",
            background: "rgba(5, 8, 30, 0.6)",
            border: "1px dashed rgba(103, 232, 249, 0.2)",
            borderRadius: "20px",
          }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📚</div>
            <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#fff", margin: "0 0 8px" }}>
              No document selected
            </h2>
            <p style={{ color: "#64748B", fontSize: "14px", margin: 0 }}>
              Upload a PDF or select a document to generate notes and flashcards
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
