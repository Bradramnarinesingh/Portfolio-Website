"use client";

import { useEffect, useRef } from "react";

/**
 * Flowing interference-wave contour canvas from the original brad1.dev identity.
 * Optimized to pause automatically when the tab is hidden or when the user
 * prefers reduced motion.
 */
export function AmbientField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId: number | null = null;
    let t = 0;
    let lastFrame = 0;
    const INTERVAL = 1000 / 28;
    let width = 0;
    let height = 0;

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const N = 18;
      const spacing = height / (N + 1);
      const A = spacing * 0.3;
      const stepX = width > 1600 ? 4 : 3;

      for (let i = 0; i < N; i++) {
        const baseY = spacing * (i + 1);
        const phase = i * 0.73;
        const edgeFade = Math.min((i + 1) / 3, (N - i) / 3, 1);

        const isTeal = i % 5 === 4;
        const baseAlpha = isTeal ? 0.045 : 0.07;
        const alpha = baseAlpha * edgeFade;
        const r = isTeal ? 55 : 100;
        const g = isTeal ? 185 : 140;
        const b = isTeal ? 215 : 255;

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.lineWidth = 0.6 + Math.sin(i * 0.8) * 0.15;
        ctx.beginPath();

        for (let x = 0; x <= width; x += stepX) {
          const y =
            baseY +
            A * 0.42 * Math.sin(x * 0.008 + t + phase) +
            A * 0.28 * Math.sin(x * 0.015 + t * 1.25 + phase + 1.3) +
            A * 0.18 * Math.sin(x * 0.028 + t * 0.72 + phase + 2.8) +
            A * 0.09 * Math.sin(x * 0.045 + t * 1.6 + phase + 4.1);

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.stroke();
      }
    };

    const stop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const loop = (ts: number) => {
      animId = requestAnimationFrame(loop);
      if (ts - lastFrame < INTERVAL) return;
      lastFrame = ts;
      draw();
      t += 0.006;
    };

    const syncRunningState = () => {
      if (reducedMotionQuery.matches) {
        stop();
        setup();
        draw(); // Render a single calm static frame when reduced motion is enabled
        return;
      }
      if (document.hidden) {
        stop();
        return;
      }
      if (animId === null) {
        lastFrame = 0;
        animId = requestAnimationFrame(loop);
      }
    };

    const onResize = () => {
      setup();
      draw();
    };

    setup();
    syncRunningState();

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", syncRunningState);
    reducedMotionQuery.addEventListener("change", syncRunningState);

    return () => {
      stop();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", syncRunningState);
      reducedMotionQuery.removeEventListener("change", syncRunningState);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="ambient-field"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
