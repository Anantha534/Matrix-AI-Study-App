import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const SplashScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 400);
          return 100;
        }
        return p + 1;
      });
    }, 25);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      style={{
        position: "fixed", inset: 0,
        background: "#00000F",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        zIndex: 99999, overflow: "hidden",
      }}
    >
      {/* NEBULA GLOW */}
      <div style={{
        position: "absolute",
        width: "800px", height: "800px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(76,29,149,0.5), transparent 70%)",
        filter: "blur(120px)", top: "-200px", left: "-200px",
      }} />
      <div style={{
        position: "absolute",
        width: "600px", height: "600px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(14,116,144,0.4), transparent 70%)",
        filter: "blur(100px)", bottom: "-150px", right: "-150px",
      }} />

      {/* LOGO */}
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        style={{ textAlign: "center", zIndex: 10 }}
      >
        {/* M ICON */}
        <motion.div
          animate={{ boxShadow: ["0 0 30px #8B5CF6", "0 0 80px #67E8F9", "0 0 30px #8B5CF6"] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          style={{
            width: "90px", height: "90px",
            borderRadius: "24px",
            background: "linear-gradient(135deg, #8B5CF6, #67E8F9)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 32px",
            fontSize: "48px", fontWeight: "900", color: "#000",
          }}
        >
          M
        </motion.div>

        {/* MATRIX TEXT */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          style={{
            fontSize: "72px", fontWeight: "900",
            margin: "0 0 12px",
            background: "linear-gradient(90deg, #fff, #67E8F9, #8B5CF6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "12px",
          }}
        >
          MATRIX
        </motion.h1>

        {/* TAGLINE */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{
            color: "#64748B", fontSize: "16px",
            letterSpacing: "6px", margin: "0 0 60px",
          }}
        >
          AI STUDY COMPANION
        </motion.p>

        {/* PROGRESS BAR */}
        <div style={{
          width: "320px", height: "3px",
          background: "rgba(255,255,255,0.08)",
          borderRadius: "10px", overflow: "hidden",
          margin: "0 auto 16px",
        }}>
          <motion.div
            style={{
              height: "100%", borderRadius: "10px",
              background: "linear-gradient(90deg, #8B5CF6, #67E8F9)",
              boxShadow: "0 0 12px #67E8F9",
              width: `${progress}%`,
            }}
          />
        </div>

        <div style={{
          color: "#475569", fontSize: "13px", letterSpacing: "3px",
        }}>
          {progress < 100 ? "LOADING..." : "READY"}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SplashScreen;