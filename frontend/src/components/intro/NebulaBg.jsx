import { motion } from "framer-motion";
import { useMemo } from "react";

const NebulaBg = () => {
  const stars = useMemo(() => (
    Array.from({ length: 90 }, (_, i) => ({
      id: i,
      size:     Math.random() * 2.5 + 0.5,
      top:      Math.random() * 100,
      left:     Math.random() * 100,
      duration: 2 + Math.random() * 4,
      delay:    Math.random() * 5,
      color:    i % 4 === 0 ? "#67E8F9" : "#ffffff",
    }))
  ), []);

  return (
    <div style={{
      position: "absolute", inset: 0,
      background: "#00000F", overflow: "hidden", zIndex: 0,
    }}>
      {/* VIOLET NEBULA */}
      <motion.div
        animate={{ x: [-30, 30, -30], scale: [1, 1.06, 1], opacity: [0.4, 0.65, 0.4] }}
        transition={{ repeat: Infinity, duration: 22, ease: "easeInOut" }}
        style={{
          position: "absolute",
          width: "900px", height: "900px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(76,29,149,0.6), transparent 70%)",
          top: "-200px", left: "-200px", filter: "blur(100px)",
        }}
      />

      {/* CYAN NEBULA */}
      <motion.div
        animate={{ x: [30, -30, 30], scale: [1, 1.08, 1], opacity: [0.3, 0.55, 0.3] }}
        transition={{ repeat: Infinity, duration: 28, ease: "easeInOut" }}
        style={{
          position: "absolute",
          width: "1000px", height: "1000px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(14,116,144,0.5), transparent 70%)",
          bottom: "-300px", right: "-200px", filter: "blur(120px)",
        }}
      />

      {/* STARS */}
      {stars.map((s) => (
        <motion.div
          key={s.id}
          animate={{ opacity: [0.15, 1, 0.15] }}
          transition={{ repeat: Infinity, duration: s.duration, delay: s.delay }}
          style={{
            position: "absolute",
            width: `${s.size}px`, height: `${s.size}px`,
            borderRadius: "50%", background: s.color,
            top: `${s.top}%`, left: `${s.left}%`,
            boxShadow: `0 0 ${s.size * 2}px ${s.color}`,
          }}
        />
      ))}

      {/* VIGNETTE */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(circle, transparent 40%, rgba(0,0,0,0.8) 100%)",
        zIndex: 2,
      }} />
    </div>
  );
};

export default NebulaBg;