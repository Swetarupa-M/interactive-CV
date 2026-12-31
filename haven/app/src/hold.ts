import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { bassMove, bassStart, bassStop, plip } from "./sound";
import { taps } from "./moments";
import { touch } from "./Flow";
import { useHaven } from "./store";

const isHoldKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";

/** Press and hold for a bass note; slide sideways to change it. */
export function useHold() {
  const set = useHaven((s) => s.set);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const holding = useRef(false);

  const start = (pressed: Element, x: number, y: number) => {
    holding.current = true;
    setSpot({ x, y });
    Object.assign(touch, { x, y, held: true });
    bassStart(x);
    if (pressed.closest(".scene")?.querySelector(".picture:last-of-type[data-water]")) {
      taps.push({ x, y, at: performance.now() / 1000 + 20 });
      plip();
    }
  };
  const stop = () => {
    if (!holding.current) return;
    holding.current = false;
    setSpot(null);
    touch.held = false;
    bassStop();
    set({ foundBass: true });
  };
  const place = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height] as const;
  };

  useEffect(() => {
    // Leaving the page mid-hold must never leave a note hanging.
    const hide = () => document.hidden && stop();
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      touch.held = false;
      if (holding.current) bassStop();
    };
  }, []);

  return {
    spot,
    handlers: {
      onPointerDown: (e: PointerEvent) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start(e.currentTarget, ...place(e));
      },
      onPointerMove: (e: PointerEvent) => {
        if (!holding.current || !e.isPrimary) return;
        const [x, y] = place(e);
        setSpot({ x, y });
        Object.assign(touch, { x, y });
        bassMove(x);
      },
      onPointerUp: stop,
      onPointerCancel: stop,
      onKeyDown: (e: KeyboardEvent) => {
        if (!isHoldKey(e)) return;
        e.preventDefault();
        if (!e.repeat) start(e.currentTarget, 0.5, 0.5);
      },
      onKeyUp: (e: KeyboardEvent) => isHoldKey(e) && stop(),
      onBlur: stop,
      onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
    },
  };
}
