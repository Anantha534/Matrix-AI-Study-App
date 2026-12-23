import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import API, { AI_CHAT_TIMEOUT_MS, getApiErrorMessage } from "../services/api";

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      id: 1, type: "ai",
      text: "Hey there! 👋 I'm your AI tutor. Ask me anything about Math, Physics, Chemistry, or Computer Science, and I'll explain it in a way that sticks.",
    },
  ]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading]   = useState(false);
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState("");
  const messagesEndRef           = useRef(null);
  const abortControllerRef       = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    API.get("/documents/")
      .then((res) => setDocuments(res.data.documents || []))
      .catch(() => {});
    return () => abortControllerRef.current?.abort();
  }, []);

  const cancelRequest = () => {
    abortControllerRef.current?.abort();
  };

  const askAI = async () => {
    if (!question.trim() || loading) return;

    const userMsg = { id: Date.now(), type: "user", text: question };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const payload = { question: userMsg.text };
      if (selectedDocId) payload.document_id = selectedDocId;
      const response = await API.post("/chat/ask", payload, {
        timeout: AI_CHAT_TIMEOUT_MS,
        signal: controller.signal,
      });
      const aiMsg = {
        id:   Date.now() + 1,
        type: "ai",
        text: response.data.answer || "I couldn't process that. Try again?",
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id:   Date.now() + 1,
          type: "ai",
          text:
            error.code === "ERR_CANCELED"
              ? "Request canceled."
              : `⚠️ ${getApiErrorMessage(error, "Unable to get a response right now.")}`,
        },
      ]);
    } finally {
      abortControllerRef.current = null;
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column",
      height: "100vh",
      background: "radial-gradient(circle at 50% 50%, rgba(139,92,246,0.08), transparent 70%)",
      padding: "32px", boxSizing: "border-box",
    }}>
      {/* HEADER */}
      <div style={{ marginBottom: "24px", flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
        <div>
          <h1 style={{
            fontSize: "32px", fontWeight: "900",
            background: "linear-gradient(90deg, #67E8F9, #8B5CF6)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            margin: "0 0 6px",
          }}>
            Matrix AI Tutor 🧠
          </h1>
          <p style={{ color: "#64748B", fontSize: "14px", margin: 0 }}>
            Ask any question and get instant explanations
          </p>
        </div>
        {documents.length > 0 && (
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: "10px",
              background: "rgba(15, 23, 42, 0.9)",
              border: "1px solid rgba(103,232,249,0.25)",
              color: "#fff",
              fontSize: "13px",
            }}
          >
            <option value="">All Documents / General</option>
            {documents.map((doc) => {
              const id = doc.document_id || doc.id;
              return (
                <option key={id} value={id}>
                  {doc.filename}
                </option>
              );
            })}
          </select>
        )}
      </div>

      {/* MESSAGES */}
      <div style={{
        flex: 1, overflowY: "auto",
        display: "flex", flexDirection: "column",
        gap: "16px", marginBottom: "20px",
        paddingRight: "8px",
      }}>
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              display: "flex",
              justifyContent: msg.type === "user" ? "flex-end" : "flex-start",
            }}
          >
            <div style={{
              maxWidth: "72%",
              padding: "14px 18px",
              borderRadius: "16px",
              background: msg.type === "user"
                ? "linear-gradient(135deg, #8B5CF6, #7C3AED)"
                : "rgba(103,232,249,0.07)",
              border: msg.type === "user"
                ? "1px solid rgba(139,92,246,0.3)"
                : "1px solid rgba(103,232,249,0.18)",
              color: "white",
              fontSize: "15px",
              lineHeight: "1.65",
              boxShadow: msg.type === "user"
                ? "0 4px 20px rgba(139,92,246,0.2)"
                : "none",
            }}>
              {msg.type === "ai" ? (
                <ReactMarkdown
                  components={{
                    p:      ({ children }) => <p style={{ margin: "0 0 8px" }}>{children}</p>,
                    strong: ({ children }) => <strong style={{ color: "#67E8F9" }}>{children}</strong>,
                    em:     ({ children }) => <em style={{ color: "#C4B5FD" }}>{children}</em>,
                    ul:     ({ children }) => <ul style={{ paddingLeft: "20px", margin: "8px 0" }}>{children}</ul>,
                    ol:     ({ children }) => <ol style={{ paddingLeft: "20px", margin: "8px 0" }}>{children}</ol>,
                    li:     ({ children }) => <li style={{ marginBottom: "4px" }}>{children}</li>,
                    code:   ({ children }) => (
                      <code style={{
                        background: "rgba(0,0,0,0.4)",
                        padding: "2px 6px", borderRadius: "4px",
                        fontFamily: "monospace", fontSize: "13px",
                        color: "#A3E635",
                      }}>
                        {children}
                      </code>
                    ),
                    h1: ({ children }) => <h1 style={{ fontSize: "20px", color: "#67E8F9", margin: "8px 0" }}>{children}</h1>,
                    h2: ({ children }) => <h2 style={{ fontSize: "18px", color: "#67E8F9", margin: "8px 0" }}>{children}</h2>,
                    h3: ({ children }) => <h3 style={{ fontSize: "16px", color: "#67E8F9", margin: "6px 0" }}>{children}</h3>,
                  }}
                >
                  {msg.text}
                </ReactMarkdown>
              ) : (
                msg.text
              )}
            </div>
          </motion.div>
        ))}

        {/* TYPING INDICATOR */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ display: "flex" }}
          >
            <div style={{
              padding: "14px 20px", borderRadius: "16px",
              background: "rgba(103,232,249,0.07)",
              border: "1px solid rgba(103,232,249,0.18)",
              display: "flex", gap: "6px", alignItems: "center",
            }}>
              {[0, 1, 2].map((dot) => (
                <motion.div
                  key={dot}
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 1.2, delay: dot * 0.2 }}
                  style={{
                    width: "8px", height: "8px",
                    borderRadius: "50%", background: "#67E8F9",
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT */}
      <div style={{
        display: "flex", gap: "12px", flexShrink: 0,
        background: "rgba(5,8,30,0.6)", padding: "16px",
        borderRadius: "18px",
        border: "1px solid rgba(103,232,249,0.15)",
        backdropFilter: "blur(10px)",
      }}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && askAI()}
          placeholder="Ask me anything..."
          disabled={loading}
          style={{
            flex: 1, padding: "13px 16px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px", color: "white",
            fontSize: "15px", outline: "none",
          }}
          onFocus={(e) => e.target.style.border = "1px solid rgba(103,232,249,0.35)"}
          onBlur={(e)  => e.target.style.border = "1px solid rgba(255,255,255,0.08)"}
        />
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={loading ? cancelRequest : askAI}
          disabled={!loading && !question.trim()}
          style={{
            padding: "13px 28px",
            background: loading
              ? "rgba(239,68,68,0.22)"
              : !question.trim()
                ? "rgba(139,92,246,0.35)"
                : "linear-gradient(90deg, #8B5CF6, #67E8F9)",
            border: loading ? "1px solid rgba(248,113,113,0.45)" : "none",
            borderRadius: "12px",
            color: loading ? "#FCA5A5" : "white",
            fontSize: "15px",
            fontWeight: "700",
            cursor: !loading && !question.trim() ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Cancel" : "Send →"}
        </motion.button>
      </div>
    </div>
  );
}