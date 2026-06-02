import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const DialogueBox = ({ title, text, buttonText, onNext, canContinue }) => {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let i = 0;
    setDisplayed("");
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, 22);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      style={{
        position: "relative",
        background: "rgba(5, 8, 30, 0.75)",
        border: "1px solid rgba(103,232,249,0.25)",
        borderRadius: "20px",
        padding: "36px 40px",
        backdropFilter: "blur(20px)",
        boxShadow: "0 0 60px rgba(103,232,249,0.07), inset 0 0 30px rgba(139,92,246,0.04)",
        overflow: "hidden",
      }}
    >
      {/* TOP BORDER GLOW */}
      <div style={{
        position: "absolute", top: 0, left: 0,
        width: "100%", height: "2px",
        background: "linear-gradient(90deg, #67E8F9, #8B5CF6)",
      }} />

      {/* GUIDE LABEL */}
      <div style={{
        color: "#67E8F9", fontSize: "12px",
        fontWeight: "800", letterSpacing: "6px",
        marginBottom: "16px",
      }}>
        GUIDE
      </div>

      {/* TITLE */}
      <h2 style={{
        color: "#fff", fontSize: "40px",
        fontWeight: "900", lineHeight: 1.15,
        margin: "0 0 20px 0",
      }}>
        {title}
      </h2>

      {/* BODY TEXT */}
      <p style={{
        color: "#CBD5E1", fontSize: "20px",
        lineHeight: 1.75, whiteSpace: "pre-line",
        minHeight: "80px", margin: "0 0 28px 0",
      }}>
        {displayed}
      </p>

      {/* BUTTON */}
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={canContinue ? onNext : undefined}
        style={{
          border: "none",
          padding: "14px 32px",
          borderRadius: "12px",
          cursor: canContinue ? "pointer" : "not-allowed",
          background: "linear-gradient(90deg, #67E8F9, #8B5CF6)",
          color: "#000",
          fontSize: "15px",
          fontWeight: "800",
          letterSpacing: "1px",
          opacity: canContinue ? 1 : 0.5,
          boxShadow: "0 0 30px rgba(103,232,249,0.3)",
        }}
      >
        {buttonText}
      </motion.button>
    </motion.div>
  );
};

export default DialogueBox;