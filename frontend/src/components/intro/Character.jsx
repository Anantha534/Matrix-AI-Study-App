import { motion } from "framer-motion";

const Character = ({ speaking, waving, intense }) => {
  return (
    <motion.div
      animate={{
        y: [0, -14, 0],
        rotate: [-0.5, 0.5, -0.5],
      }}
      transition={{
        repeat: Infinity,
        duration: 4,
        ease: "easeInOut",
      }}
      style={{
        position: "relative",
        width: "320px",
        height: "580px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        willChange: "transform",
      }}
    >
      {/* CHARACTER (replaces broken motion.img) */}
      <motion.div
        animate={{
          scale: [1, 1.02, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 3,
        }}
        style={{
          width: "260px",
          height: "420px",
          position: "relative",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* HEAD */}
        <div
          style={{
            position: "absolute",
            top: "0",
            width: "170px",
            height: "190px",
            borderRadius: "50%",
            background:
              "linear-gradient(180deg,#f5d0fe,#ddd6fe)",
            boxShadow:
              "0 0 40px rgba(255,255,255,0.18)",
          }}
        >
          {/* EYES */}
          <div
            style={{
              position: "absolute",
              top: "78px",
              left: "34px",
              width: "30px",
              height: "16px",
              borderRadius: "50%",
              background: "#050816",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: "78px",
              right: "34px",
              width: "30px",
              height: "16px",
              borderRadius: "50%",
              background: "#050816",
            }}
          />

          {/* GLOWING PUPILS */}
          <motion.div
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
            }}
            style={{
              position: "absolute",
              top: "82px",
              left: "44px",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#67E8F9",
              boxShadow: "0 0 10px #67E8F9",
            }}
          />

          <motion.div
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
            }}
            style={{
              position: "absolute",
              top: "82px",
              right: "44px",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#67E8F9",
              boxShadow: "0 0 10px #67E8F9",
            }}
          />

          {/* MOUTH */}
          <div
            style={{
              position: "absolute",
              bottom: "38px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "42px",
              height: "14px",
              borderBottom: "4px solid #67E8F9",
              borderRadius: "0 0 40px 40px",
            }}
          />
        </div>

        {/* BODY */}
        <div
          style={{
            position: "absolute",
            bottom: "0",
            width: "210px",
            height: "240px",
            borderRadius: "100px 100px 40px 40px",
            background:
              "linear-gradient(180deg, rgba(139,92,246,0.95), rgba(103,232,249,0.65))",
            boxShadow:
              "0 0 60px rgba(139,92,246,0.35)",
          }}
        />
      </motion.div>

      {/* GLOW */}
      <motion.div
        animate={{
          opacity: [0.2, 0.4, 0.2],
          scale: [1, 1.08, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 4,
        }}
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(103,232,249,0.18), transparent 70%)",
          filter: "blur(60px)",
          zIndex: -1,
        }}
      />
    </motion.div>
  );
};

export default Character;