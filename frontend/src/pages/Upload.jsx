import { useState, useRef } from "react";
import { motion } from "framer-motion";
import axios from "axios";

const PDFUpload = () => {
  const [file, setFile]                 = useState(null);
  const [uploading, setUploading]       = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const fileInputRef                    = useRef(null);

  const handleFileSelect = (e) => {
    const selected = e.target.files?.[0];
    if (selected && selected.type === "application/pdf") {
      setFile(selected);
    } else {
      alert("Please select a PDF file");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.style.borderColor       = "#67E8F9";
    e.currentTarget.style.backgroundColor   = "rgba(103,232,249,0.08)";
  };

  const handleDragLeave = (e) => {
    e.currentTarget.style.borderColor       = "rgba(103,232,249,0.15)";
    e.currentTarget.style.backgroundColor   = "rgba(5,8,30,0.6)";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.style.borderColor       = "rgba(103,232,249,0.15)";
    e.currentTarget.style.backgroundColor   = "rgba(5,8,30,0.6)";
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.type === "application/pdf") {
      setFile(dropped);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file, file.name);

      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:8000/api/v1/upload/pdf",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUploadedFiles((prev) => [
        ...prev,
        {
          id:         response.data.document_id || Date.now(),
          filename:   file.name,
          size:       file.size,
          uploadedAt: new Date().toLocaleString(),
        },
      ]);

      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

    } catch (error) {
      console.error("Upload error:", error.response?.data || error.message);
      alert(`Upload failed: ${JSON.stringify(error.response?.data?.detail || error.message)}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", padding: "32px",
      background: "radial-gradient(circle at 50% 50%, rgba(103,232,249,0.08), transparent 70%)",
    }}>
      {/* HEADER */}
      <div style={{ marginBottom: "40px" }}>
        <h1 style={{
          fontSize: "36px", fontWeight: "900",
          background: "linear-gradient(90deg, #67E8F9, #8B5CF6)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          margin: "0 0 8px",
        }}>
          Upload Study Material 📖
        </h1>
        <p style={{ color: "#64748B", fontSize: "14px", margin: 0 }}>
          Upload PDFs and let AI analyze them for summaries, flashcards, and quizzes
        </p>
      </div>

      <div style={{ maxWidth: "800px", margin: "0 auto" }}>

        {/* DROP ZONE */}
        <motion.div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          whileHover={{ scale: 1.01 }}
          onClick={() => fileInputRef.current?.click()}
          style={{
            background: "rgba(5,8,30,0.6)",
            border: "2px dashed rgba(103,232,249,0.15)",
            borderRadius: "20px", padding: "60px 40px",
            textAlign: "center", cursor: "pointer",
            transition: "all 0.3s", marginBottom: "24px",
            backdropFilter: "blur(10px)",
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            style={{ display: "none" }}
          />

          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📄</div>

          <h2 style={{
            fontSize: "20px", fontWeight: "700",
            color: "#fff", margin: "0 0 8px",
          }}>
            {file ? file.name : "Drop your PDF here"}
          </h2>

          <p style={{ color: "#64748B", margin: 0, fontSize: "14px" }}>
            {file
              ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
              : "or click to browse • Max 20MB"}
          </p>

          {file && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              style={{
                marginTop: "16px", padding: "8px 16px",
                background: "rgba(239,68,68,0.15)", border: "none",
                borderRadius: "8px", color: "#FCA5A5",
                fontSize: "12px", fontWeight: "700", cursor: "pointer",
              }}
            >
              Clear Selection
            </motion.button>
          )}
        </motion.div>

        {/* UPLOAD BUTTON */}
        {file && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleUpload}
            disabled={uploading}
            style={{
              width: "100%", padding: "16px",
              background: uploading
                ? "rgba(139,92,246,0.4)"
                : "linear-gradient(90deg, #8B5CF6, #67E8F9)",
              border: "none", borderRadius: "12px",
              color: uploading ? "#94A3B8" : "#000",
              fontSize: "15px", fontWeight: "700",
              cursor: uploading ? "not-allowed" : "pointer",
              marginBottom: "32px",
              boxShadow: uploading ? "none" : "0 0 30px rgba(139,92,246,0.25)",
            }}
          >
            {uploading ? "🔄 Uploading & Analyzing..." : "Upload & Analyze →"}
          </motion.button>
        )}

        {/* UPLOADED FILES LIST */}
        {uploadedFiles.length > 0 && (
          <div>
            <h3 style={{
              fontSize: "14px", fontWeight: "700",
              color: "#67E8F9", letterSpacing: "3px",
              margin: "0 0 16px",
            }}>
              UPLOADED FILES
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {uploadedFiles.map((f) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    padding: "16px",
                    background: "rgba(5,8,30,0.6)",
                    border: "1px solid rgba(103,232,249,0.15)",
                    borderRadius: "12px",
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ color: "#fff", fontWeight: "700", marginBottom: "4px" }}>
                      📄 {f.filename}
                    </div>
                    <div style={{ color: "#64748B", fontSize: "12px" }}>
                      {(f.size / 1024 / 1024).toFixed(2)} MB • {f.uploadedAt}
                    </div>
                  </div>
                  <div style={{
                    padding: "6px 12px",
                    background: "rgba(163,230,53,0.15)",
                    border: "1px solid rgba(163,230,53,0.3)",
                    borderRadius: "6px", color: "#A3E635",
                    fontSize: "12px", fontWeight: "700",
                  }}>
                    ✓ Processed
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFUpload;