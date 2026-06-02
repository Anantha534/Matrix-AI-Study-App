import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import API from "../services/api";

export default function Notes() {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await API.get("/documents/");
      setDocuments(response.data.documents || []);
    } catch (error) {
      console.error("Failed to fetch documents:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (docId) => {
    try {
      await API.delete(`/documents/${docId}`);
      setDocuments(documents.filter((d) => d.id !== docId));
      setSelectedDoc(null);
    } catch (error) {
      console.error("Failed to delete document:", error);
    }
  };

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
          marginBottom: "20px",
          margin: 0,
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
              {documents.map((doc) => (
                <motion.button
                  key={doc.id}
                  whileHover={{ x: 4 }}
                  onClick={() => setSelectedDoc(doc)}
                  style={{
                    padding: "14px 16px",
                    background: selectedDoc?.id === doc.id
                      ? "linear-gradient(135deg, #8B5CF6, #7C3AED)"
                      : "rgba(255, 255, 255, 0.05)",
                    border: selectedDoc?.id === doc.id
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
                  <div style={{ fontSize: "11px", color: "#64748B", marginTop: "4px" }}>
                    {doc.pages || 1} pages
                  </div>
                </motion.button>
              ))}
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
            key={selectedDoc.id}
            style={{
              background: "rgba(5, 8, 30, 0.6)",
              border: "1px solid rgba(103, 232, 249, 0.15)",
              borderRadius: "20px",
              padding: "32px",
              backdropFilter: "blur(10px)",
            }}
          >
            {/* HEADER */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "32px" }}>
              <div>
                <h1 style={{
                  fontSize: "28px",
                  fontWeight: "900",
                  margin: "0 0 8px",
                  color: "#fff",
                }}>
                  {selectedDoc.filename}
                </h1>
                <p style={{ color: "#64748B", margin: 0, fontSize: "14px" }}>
                  {selectedDoc.pages || 1} pages • Uploaded recently
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => deleteDocument(selectedDoc.id)}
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

            {/* TABS */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "24px", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "12px" }}>
              {["Summary", "Flashcards"].map((tab) => (
                <button
                  key={tab}
                  style={{
                    padding: "8px 16px",
                    background: "transparent",
                    border: "none",
                    color: "#67E8F9",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                    borderBottom: tab === "Summary" ? "2px solid #67E8F9" : "none",
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* SUMMARY CONTENT */}
            <div style={{ marginBottom: "24px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "16px", color: "#fff" }}>
                📌 Key Summary
              </h3>
              <p style={{
                color: "#CBD5E1",
                lineHeight: "1.8",
                fontSize: "14px",
              }}>
                This document contains important study material. The AI has processed and summarized the content. 
                Key topics include:
              </p>
              <ul style={{ color: "#CBD5E1", lineHeight: "1.8", fontSize: "14px", marginTop: "12px", paddingLeft: "20px" }}>
                <li>Main concept 1</li>
                <li>Main concept 2</li>
                <li>Main concept 3</li>
              </ul>
            </div>

            {/* FLASHCARDS PREVIEW */}
            <div>
              <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "16px", color: "#fff" }}>
                🎴 Generated Flashcards
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px" }}>
                {[1, 2, 3, 4].map((i) => (
                  <motion.div
                    key={i}
                    whileHover={{ y: -4 }}
                    style={{
                      padding: "20px",
                      background: "rgba(139, 92, 246, 0.1)",
                      border: "1px solid rgba(139, 92, 246, 0.2)",
                      borderRadius: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontSize: "13px", fontWeight: "600", color: "#8B5CF6", marginBottom: "8px" }}>
                      Q{i}
                    </div>
                    <p style={{ fontSize: "14px", color: "#CBD5E1", margin: 0, minHeight: "40px" }}>
                      What is important concept {i}?
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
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
              Upload a PDF or select a document to view notes and flashcards
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
