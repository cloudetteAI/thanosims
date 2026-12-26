import { useEffect, useRef } from "react";
import { drawWarRoom } from "../sim/drawWarRoom";

export function WarRoomBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId = 0;
    let lastWidth = 0;
    let lastHeight = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const cssWidth = Math.max(320, window.innerWidth);
      const cssHeight = Math.max(480, window.innerHeight);
      if (cssWidth === lastWidth && cssHeight === lastHeight) return;
      lastWidth = cssWidth;
      lastHeight = cssHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      frame += reduceMotion ? 0 : 1;
      drawWarRoom(ctx, lastWidth || window.innerWidth, lastHeight || window.innerHeight, frame);
      if (!reduceMotion) {
        animId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    const onResize = () => {
      resize();
      if (reduceMotion) draw();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="war-room" aria-hidden="true">
      <canvas ref={canvasRef} className="war-room-canvas" />
      <div className="war-room-veil" />
    </div>
  );
}
