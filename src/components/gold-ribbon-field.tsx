"use client";

import { useEffect, useRef } from "react";

type DustParticle = { x: number; y: number; size: number; phase: number };

export function GoldRibbonField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrameAt = 0;
    let dust: DustParticle[] = [];

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      let seed = 731;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      dust = Array.from({ length: Math.min(420, Math.round((width * height) / 1800)) }, () => ({
        x: random() * width,
        y: random() * height,
        size: 0.35 + random() * 0.7,
        phase: random() * Math.PI * 2,
      }));
    };

    const draw = (timestamp: number) => {
      if (!motionPreference.matches && timestamp - lastFrameAt < 32) {
        frame = window.requestAnimationFrame(draw);
        return;
      }
      lastFrameAt = timestamp;
      context.clearRect(0, 0, width, height);
      const time = motionPreference.matches ? 0 : timestamp * 0.00032;
      const columns = Math.min(360, Math.max(160, Math.round(width / 2.8)));
      const rows = Math.min(100, Math.max(56, Math.round(height / 7.5)));

      // A soft gold atmosphere beneath the particles keeps the ribbon luminous.
      context.save();
      context.globalCompositeOperation = "screen";
      for (let column = 0; column <= columns; column += 3) {
        const progress = column / columns;
        const center = height * 0.42
          + Math.sin(progress * 6.4 - time * 1.75) * height * 0.15
          + Math.sin(progress * 13.2 + time * 0.7) * height * 0.04;
        const spread = height * (0.2 + Math.sin(progress * 5.2 - time * 0.65) * 0.025);
        const x = progress * width;
        const glow = context.createLinearGradient(0, center - spread, 0, center + spread);
        glow.addColorStop(0, "rgba(199, 167, 122, 0)");
        glow.addColorStop(0.35, "rgba(199, 167, 122, 0.065)");
        glow.addColorStop(0.5, "rgba(238, 207, 158, 0.23)");
        glow.addColorStop(0.65, "rgba(199, 167, 122, 0.07)");
        glow.addColorStop(1, "rgba(199, 167, 122, 0)");
        context.fillStyle = glow;
        context.fillRect(x - width / columns * 2, center - spread, width / columns * 4, spread * 2);
      }

      // Fine points form a wide, undulating ribbon like the supplied video.
      for (let column = 0; column <= columns; column += 1) {
        const progress = column / columns;
        const x = progress * width;
        const center = height * 0.42
          + Math.sin(progress * 6.4 - time * 1.75) * height * 0.15
          + Math.sin(progress * 13.2 + time * 0.7) * height * 0.04;
        const spread = height * (0.2 + Math.sin(progress * 5.2 - time * 0.65) * 0.025);

        for (let row = 0; row <= rows; row += 1) {
          const across = row / rows;
          const depth = across * 2 - 1;
          const hash = Math.sin(column * 12.9898 + row * 78.233) * 43758.5453;
          const texture = (hash - Math.floor(hash)) * 2 - 1;
          const drift = Math.sin(time * 3.2 + column * 0.16 + row * 0.37);
          const px = x + ((texture + 1) * 0.5) * (width / columns)
            + Math.sin(time * 1.2 + progress * 2.2 + row * 0.18) * 3;
          const py = center + depth * spread + texture * 2.8 + drift * 2.2;
          const edgeFade = Math.max(0, 1 - Math.abs(depth) ** 1.65);
          const ridge = Math.exp(-(((depth - 0.04) / 0.2) ** 2));
          const twinkle = 0.68 + (Math.sin(column * 0.31 + row * 0.83 + time * 3) + 1) * 0.16;
          const alpha = (0.075 + ridge * 0.65) * edgeFade * twinkle;
          const size = 0.5 + Math.max(0, texture) * 0.85 + ridge * 0.4;
          context.fillStyle = ridge > 0.38
            ? `rgba(244, 218, 177, ${alpha})`
            : `rgba(199, 167, 122, ${alpha})`;
          context.fillRect(px, py, size, size);
        }
      }

      // A sparse dust field carries the same motion beyond the bright band.
      for (const particle of dust) {
        const shimmer = 0.035 + (Math.sin(particle.phase + time * 2) + 1) * 0.035;
        context.fillStyle = `rgba(199, 167, 122, ${shimmer})`;
        context.fillRect(particle.x, particle.y, particle.size, particle.size);
      }
      context.restore();

      if (!motionPreference.matches && document.visibilityState === "visible") {
        frame = window.requestAnimationFrame(draw);
      }
    };

    const startOrFreeze = () => {
      window.cancelAnimationFrame(frame);
      draw(0);
      if (!motionPreference.matches && document.visibilityState === "visible") {
        frame = window.requestAnimationFrame(draw);
      }
    };

    resize();
    startOrFreeze();
    const onResize = () => {
      resize();
      startOrFreeze();
    };
    window.addEventListener("resize", onResize, { passive: true });
    motionPreference.addEventListener("change", startOrFreeze);
    document.addEventListener("visibilitychange", startOrFreeze);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      motionPreference.removeEventListener("change", startOrFreeze);
      document.removeEventListener("visibilitychange", startOrFreeze);
    };
  }, []);

  return <canvas ref={canvasRef} className="gold-ribbon-canvas" aria-hidden="true" />;
}
