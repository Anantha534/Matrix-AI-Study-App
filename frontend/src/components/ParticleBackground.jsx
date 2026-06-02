import { useMemo } from "react";

const ParticleBackground = () => {

  // useMemo — particles generated once, not on every render
  const particles = useMemo(() => (
    Array.from({ length: 70 }, (_, i) => ({
      id:       i,
      width:    Math.random() * 3 + 1,
      height:   Math.random() * 3 + 1,
      top:      Math.random() * 100,
      left:     Math.random() * 100,
      duration: 8 + Math.random() * 10,
      delay:    Math.random() * 8,
      color:    i % 3 === 0 ? "#8B5CF6"
              : i % 3 === 1 ? "#67E8F9"
              : "#A5F3FC",
      opacity:  0.2 + Math.random() * 0.5,
    }))
  ), []);

  return (
    <>
      {/* Keyframes injected once */}
      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(0px)   scale(1);    opacity: var(--op); }
          50%  { transform: translateY(-40px) scale(1.15); opacity: calc(var(--op) * 1.4); }
          100% { transform: translateY(0px)   scale(1);    opacity: var(--op); }
        }
      `}</style>

      <div
        style={{
          position: "absolute",
          inset:    0,
          overflow: "hidden",
          zIndex:   0,
          pointerEvents: "none",
        }}
      >
        {particles.map((p) => (
          <span
            key={p.id}
            style={{
              position:     "absolute",
              width:        `${p.width}px`,
              height:       `${p.height}px`,
              borderRadius: "50%",
              background:   p.color,
              opacity:      p.opacity,
              top:          `${p.top}%`,
              left:         `${p.left}%`,
              "--op":       p.opacity,
              boxShadow:    `0 0 ${p.width * 2}px ${p.color}`,
              animation:    `floatUp ${p.duration}s ${p.delay}s ease-in-out infinite`,
              willChange:   "transform, opacity",
            }}
          />
        ))}
      </div>
    </>
  );
};

export default ParticleBackground;