import { motion, useReducedMotion } from "framer-motion";

const COLORS = ["#fbbf24", "#34d399", "#7dd3fc", "#fecdd3", "#d8b4fe", "#f8fafc"];

export default function ConfettiBurst({ x, y }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return null;

  const particles = Array.from({ length: 16 }).map((_, index) => {
    const angle = (index / 16) * Math.PI * 2 + Math.random() * 0.4;
    const distance = 34 + Math.random() * 46;

    return {
      id: index,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance - 14,
      rotate: (Math.random() - 0.5) * 320,
      color: COLORS[index % COLORS.length],
      size: 3 + Math.random() * 3,
      delay: Math.random() * 0.08,
    };
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-40"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="absolute rounded-[1px]"
          style={{
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
          }}
          initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
          animate={{
            opacity: 0,
            x: particle.dx,
            y: particle.dy,
            scale: 0.4,
            rotate: particle.rotate,
          }}
          transition={{
            duration: 0.85,
            delay: particle.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}
