import { motion } from "framer-motion";
import { useMemo } from "react";

const ShootingStar = () => {

  // Randomize origin per mount so repeated stars feel natural
  const origin = useMemo(() => ({
    startX: -300 - Math.random() * 200,
    startY: -100 - Math.random() * 150,
    endX:   1600 + Math.random() * 300,
    endY:    600 + Math.random() * 200,
    delay:  Math.random() * 6,
    duration: 6 + Math.random() * 4,
  }), []);

  return (
    <motion.div
      animate={{
        x:       [origin.startX, origin.endX],
        y:       [origin.startY, origin.endY],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        repeat:   Infinity,
        duration: origin.duration,
        delay:    origin.delay,
        ease:     "easeIn",
        times:    [0, 0.1, 0.85, 1], // fast appear, slow fade
      }}
      style={{
        position:  "absolute",
        width:     "180px",
        height:    "1.5px",
        background:"linear-gradient(90deg, rgba(255,255,255,0.95), rgba(103,232,249,0.4), transparent)",
        boxShadow: "0 0 12px rgba(255,255,255,0.8), 0 0 24px rgba(103,232,249,0.4)",
        rotate:    "25deg",
        zIndex:    3,
        pointerEvents: "none",
        borderRadius: "2px",
      }}
    />
  );
};

// Use multiple instances for a richer sky
export const ShootingStars = () => (
  <>
    <ShootingStar />
    <ShootingStar />
    <ShootingStar />
  </>
);

export default ShootingStar;