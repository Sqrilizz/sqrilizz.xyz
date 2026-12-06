import { useEffect, useRef } from "react";

const FLAKE_COLORS = [
  "rgba(255, 255, 255, 0.85)",
  "rgba(226, 232, 240, 0.7)",
  "rgba(191, 219, 254, 0.6)",
  "rgba(254, 243, 199, 0.55)",
];

function createFlake(width, height, initial = false) {
  const radius = 0.7 + Math.random() * 1.9;
  return {
    x: Math.random() * width,
    y: initial ? Math.random() * height : -10,
    radius,
    speed: 0.25 + radius * 0.22 + Math.random() * 0.35,
    drift: 0.15 + Math.random() * 0.35,
    sway: 0.004 + Math.random() * 0.008,
    phase: Math.random() * Math.PI * 2,
    color: FLAKE_COLORS[Math.floor(Math.random() * FLAKE_COLORS.length)],
  };
}

function drawFlake(ctx, flake) {
  ctx.beginPath();
  ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
  ctx.fillStyle = flake.color;
  ctx.fill();
}

export default function Snowfall({ className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;

    let frame = 0;
    let width = 0;
    let height = 0;
    let flakes = [];
    let running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = Math.min(90, Math.max(26, Math.round(width / 20)));
      flakes = Array.from({ length: density }, () =>
        createFlake(width, height, true),
      );

      if (reduceMotion) {
        ctx.clearRect(0, 0, width, height);
        flakes.forEach((flake) => drawFlake(ctx, flake));
      }
    };

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        flake.y += flake.speed;
        flake.x +=
          Math.sin((flake.y + flake.phase) * flake.sway) * flake.drift;

        if (flake.y > height + 12) {
          Object.assign(flake, createFlake(width, height, false));
        }
        if (flake.x < -12) flake.x = width + 12;
        if (flake.x > width + 12) flake.x = -12;

        drawFlake(ctx, flake);
      }

      frame = window.requestAnimationFrame(tick);
    };

    resize();

    if (!reduceMotion) {
      frame = window.requestAnimationFrame(tick);
    }

    const onVisibilityChange = () => {
      if (reduceMotion) return;
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        frame = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 ${className}`}
    />
  );
}
