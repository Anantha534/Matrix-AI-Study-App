import { useEffect, useRef } from "react";

const PARTICLE_COUNT = 60;
const COLORS = [
  "103,232,249", // cyan
  "139,92,246",  // violet
  "165,243,252", // light cyan
];

const CosmicDust = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animFrameId;

    // ── Sizing ──────────────────────────────
    let width  = window.innerWidth;
    let height = window.innerHeight;

    canvas.width  = width;
    canvas.height = height;

    // ── Resize handler ──────────────────────
    const handleResize = () => {
      width  = window.innerWidth;
      height = window.innerHeight;
      canvas.width  = width;
      canvas.height = height;
    };
    window.addEventListener("resize", handleResize);

    // ── Particles ───────────────────────────
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x:       Math.random() * width,
      y:       Math.random() * height,
      radius:  Math.random() * 1.8 + 0.4,
      speed:   Math.random() * 0.35 + 0.08,
      opacity: Math.random() * 0.45 + 0.1,
      color:   COLORS[Math.floor(Math.random() * COLORS.length)],
      drift:   (Math.random() - 0.5) * 0.2, // subtle horizontal drift
    }));

    // ── Animation loop ───────────────────────
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        // Move up + slight horizontal drift
        p.y -= p.speed;
        p.x += p.drift;

        // Reset when out of bounds
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10 || p.x > width + 10) {
          p.x = Math.random() * width;
        }

        // Draw with glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${p.opacity})`;
        ctx.shadowBlur  = 6;
        ctx.shadowColor = `rgba(${p.color},0.8)`;
        ctx.fill();
        ctx.shadowBlur = 0; // reset — prevent bleed to other particles
      });

      animFrameId = requestAnimationFrame(animate);
    };

    animate();

    // ── Cleanup ─────────────────────────────
    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position:      "absolute",
        inset:         0,
        width:         "100%",
        height:        "100%",
        pointerEvents: "none",
        zIndex:        2,
      }}
    />
  );
};

export default CosmicDust;