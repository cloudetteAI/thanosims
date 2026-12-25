import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  canvasToBorderPoint,
  drawWorld,
  hitDomain,
  hitTestWorld,
  hitZone,
  type DrawResult,
  type WorldDrawState,
} from "../sim/drawWorld";
import type { BorderPoint, DeckId, DomainId, GlobalZoneId } from "../types";

export type BorderTool = "idle" | "vertex" | "freehand";

type WorldCanvasProps = {
  state: Omit<
    WorldDrawState,
    | "hoverDomain"
    | "hoverDeck"
    | "globeSpin"
    | "draftBorder"
    | "solvedCount"
    | "stability"
    | "strained"
    | "crisis"
    | "thriving"
    | "wildcardActive"
  > &
    Partial<
      Pick<WorldDrawState, "solvedCount" | "stability" | "strained" | "crisis" | "thriving" | "wildcardActive">
    >;
  draftBorder: BorderPoint[];
  borderTool: BorderTool;
  onSelectDomain: (domainId: DomainId) => void;
  onToggleZone: (zoneId: GlobalZoneId) => void;
  onCycleDeck: (deckId: DeckId) => void;
  onAddBorderPoint: (point: BorderPoint) => void;
};

export function WorldCanvas({
  state,
  draftBorder,
  borderTool,
  onSelectDomain,
  onToggleZone,
  onCycleDeck,
  onAddBorderPoint,
}: WorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resultRef = useRef<DrawResult>({ hits: [], globe: null });
  const stateRef = useRef(state);
  const draftRef = useRef(draftBorder);
  const toolRef = useRef(borderTool);
  const spinRef = useRef(18);
  const dragRef = useRef<{ x: number; spin: number; moved: boolean } | null>(null);
  const [hoverDomain, setHoverDomain] = useState<DomainId | null>(null);
  const [hoverDeck, setHoverDeck] = useState<DeckId | null>(null);
  const hoverDomainRef = useRef(hoverDomain);
  const hoverDeckRef = useRef(hoverDeck);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    hoverDomainRef.current = hoverDomain;
    hoverDeckRef.current = hoverDeck;
  }, [hoverDeck, hoverDomain]);

  useEffect(() => {
    draftRef.current = draftBorder;
  }, [draftBorder]);

  useEffect(() => {
    toolRef.current = borderTool;
  }, [borderTool]);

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
      const cssWidth = Math.max(280, canvas.clientWidth);
      const cssHeight = Math.max(180, canvas.clientHeight);
      if (cssWidth === lastWidth && cssHeight === lastHeight) return;
      lastWidth = cssWidth;
      lastHeight = cssHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      frame += reduceMotion ? 0.15 : 1;
      if (!dragRef.current && stateRef.current.worldType === "global" && !reduceMotion) {
        spinRef.current += 0.08;
      }
      resultRef.current = drawWorld(ctx, canvas.clientWidth, canvas.clientHeight, frame, {
        ...stateRef.current,
        hoverDomain: hoverDomainRef.current,
        hoverDeck: hoverDeckRef.current,
        globeSpin: spinRef.current,
        draftBorder: draftRef.current,
        solvedCount: stateRef.current.solvedCount ?? 0,
        stability: stateRef.current.stability ?? 70,
        strained: stateRef.current.strained ?? false,
        crisis: stateRef.current.crisis ?? false,
        thriving: stateRef.current.thriving ?? false,
        wildcardActive: stateRef.current.wildcardActive ?? false,
      });
      animId = window.requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement ?? canvas);
    animId = window.requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animId);
    };
  }, []);

  const pointerToCanvas = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const drawing = borderTool !== "idle" && state.worldType === "isolated";

  return (
    <div className="holo-stage">
      <canvas
        ref={canvasRef}
        className={drawing ? "world-canvas drawing" : "world-canvas"}
        role="img"
        aria-label="Interactive holographic viewport for the selected world scope. Drag the globe, tap zones or decks, or draw a region border."
        onPointerMove={(event) => {
          const point = pointerToCanvas(event);
          if (!point) return;
          if (dragRef.current && state.worldType === "global") {
            const delta = point.x - dragRef.current.x;
            if (Math.abs(delta) > 3) dragRef.current.moved = true;
            spinRef.current = dragRef.current.spin - delta * 0.35;
            return;
          }
          if (drawing && borderTool === "freehand" && event.buttons === 1) {
            onAddBorderPoint(canvasToBorderPoint(point.x, point.y, point.width, point.height));
            return;
          }
          const hit = hitTestWorld(resultRef.current, point.x, point.y);
          setHoverDomain(hitDomain(hit));
          setHoverDeck(hit?.kind === "deck" ? hit.deckId : null);
        }}
        onPointerLeave={() => {
          setHoverDomain(null);
          setHoverDeck(null);
          dragRef.current = null;
        }}
        onPointerDown={(event) => {
          const point = pointerToCanvas(event);
          if (!point) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          if (drawing) {
            onAddBorderPoint(canvasToBorderPoint(point.x, point.y, point.width, point.height));
            return;
          }
          if (state.worldType === "global") {
            dragRef.current = { x: point.x, spin: spinRef.current, moved: false };
            return;
          }
          const hit = hitTestWorld(resultRef.current, point.x, point.y);
          if (hit?.kind === "domain") onSelectDomain(hit.domainId);
          if (hit?.kind === "deck") onCycleDeck(hit.deckId);
        }}
        onPointerUp={(event) => {
          const point = pointerToCanvas(event);
          if (state.worldType === "global" && dragRef.current && point && !dragRef.current.moved) {
            const zoneId = hitZone(hitTestWorld(resultRef.current, point.x, point.y));
            if (zoneId) onToggleZone(zoneId);
          }
          dragRef.current = null;
        }}
      />
    </div>
  );
}
