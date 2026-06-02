import { motion } from "framer-motion";
import { useMemo } from "react";

const AICharacter = ({ intense }) => {
  const particles = useMemo(() => (
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      top:      20 + Math.random() * 60,
      left:     10 + Math.random() * 80,
      duration: 3 + Math.random() * 3,
      delay:    Math.random() * 3,
      color:    i % 2 === 0 ? "#8B5CF6" : "#67E8F9",
    }))
  ), []);

  return (
    <div style={{
      position: "relative",
      width: "420px", height: "650px",
      display: "flex", alignItems: "flex-end",
      justifyContent: "center",
    }}>
      {/* AURA */}
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: intense ? [0.6, 1, 0.6] : [0.35, 0.65, 0.35] }}
        transition={{ repeat: Infinity, duration: 4 }}
        style={{
          position: "absolute",
          width: "400px", height: "400px",
          borderRadius: "50%", top: "80px",
          background: "radial-gradient(circle, rgba(139,92,246,0.5), rgba(103,232,249,0.2), transparent 70%)",
          filter: "blur(50px)",
        }}
      />

      {/* IMAGE */}
      <motion.img
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        src="/assets/ai-girl.png"
        alt="AI Guide"
        onError={(e) => { e.target.style.display = "none"; }}
        style={{
          width: "100%", maxWidth: "420px",
          objectFit: "contain", position: "relative", zIndex: 5,
          filter: `
            drop-shadow(0 0 30px rgba(139,92,246,0.7))
            drop-shadow(0 0 60px rgba(103,232,249,0.4))
          `,
        }}
      />

      {/* SCANLINE */}
      <motion.div
        animate={{ y: [-200, 400] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: "linear" }}
        style={{
          position: "absolute", width: "100%", height: "100px",
          background: "linear-gradient(180deg, transparent, rgba(103,232,249,0.1), transparent)",
          filter: "blur(8px)", zIndex: 6, pointerEvents: "none",
        }}
      />

      {/* PARTICLES */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          animate={{ y: [0, -35, 0], opacity: [0.1, 0.8, 0.1] }}
          transition={{ repeat: Infinity, duration: p.duration, delay: p.delay }}
          style={{
            position: "absolute",
            width: "4px", height: "4px", borderRadius: "50%",
            background: p.color, boxShadow: "0 0 8px currentColor",
            top: `${p.top}%`, left: `${p.left}%`, zIndex: 7,
          }}
        />
      ))}
    </div>
  );
};

export default AICharacter;