"use client";

import { useEffect, useRef } from "react";

/**
 * Flowing interference-wave contour canvas from the original brad1.dev identity.
 * Sized by CSS (`100lvh`) rather than inline `window.innerHeight` pixels so the
 * atmospheric field extends seamlessly behind iOS Safari's dynamic toolbars,
 * and pauses automatically when hidden or under reduced motion.
 */
export function AmbientField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Move a single viewport-sized scene without a fixed edge layer on iOS.
  // Scroll events already follow display updates. Avoid layout reads here.
  useEffect(() => {
    const scene = canvasRef.current?.closest<HTMLElement>(".ambient-scene");
    if (!scene) return;
    const touch = window.matchMedia("(any-pointer: coarse)");
    const follow = () => {
      scene.style.transform = `translate3d(0, ${window.scrollY}px, 0)`;
    };
    const detach = () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("pageshow", follow);
      scene.style.removeProperty("transform");
    };
    const sync = () => {
      detach();
      if (!touch.matches) return;
      follow();
      window.addEventListener("scroll", follow, { passive: true });
      window.addEventListener("pageshow", follow);
    };
    sync();
    touch.addEventListener("change", sync);
    return () => {
      detach();
      touch.removeEventListener("change", sync);
    };
  }, []);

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
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nextHeight = Math.max(1, Math.round(rect.height || window.innerHeight));

      if (nextWidth === width && nextHeight === height) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      if (width <= 0 || height <= 0) return;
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
        draw();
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

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(canvas);

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });
    window.visualViewport?.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", syncRunningState);
    reducedMotionQuery.addEventListener("change", syncRunningState);

    return () => {
      stop();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", syncRunningState);
      reducedMotionQuery.removeEventListener("change", syncRunningState);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="ambient-field" />;
}
