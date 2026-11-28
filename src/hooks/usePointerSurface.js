import { useEffect, useRef } from "react";

// Pointer motion writes only CSS variables, at most once per animation frame.
export default function usePointerSurface(rotation = 3) {
  const ref = useRef(null);
  const pending = useRef(0);
  const point = useRef({ x: 0, y: 0 });
  const enabled = useRef(false);
  useEffect(() => {
    if (!window.matchMedia || !window.requestAnimationFrame) return;
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const element = ref.current;
    const reset = () => {
      cancelAnimationFrame(pending.current);
      pending.current = 0;
      element?.removeAttribute("data-pointer-active");
      element?.style.removeProperty("--tilt-x");
      element?.style.removeProperty("--tilt-y");
    };
    const update = () => {
      enabled.current = pointer.matches && !motion.matches;
      if (!enabled.current) reset();
    };
    update();
    pointer.addEventListener("change", update);
    motion.addEventListener("change", update);
    return () => {
      reset();
      pointer.removeEventListener("change", update);
      motion.removeEventListener("change", update);
    };
  }, []);
  function onPointerMove(event) {
    if (!enabled.current || event.pointerType !== "mouse") return;
    point.current = { x: event.clientX, y: event.clientY };
    if (pending.current) return;
    pending.current = requestAnimationFrame(() => {
      pending.current = 0;
      const element = ref.current;
      if (!element) return;
      const bounds = element.getBoundingClientRect();
      const x = Math.max(
        0,
        Math.min(1, (point.current.x - bounds.left) / bounds.width),
      );
      const y = Math.max(
        0,
        Math.min(1, (point.current.y - bounds.top) / bounds.height),
      );
      element.style.setProperty("--pointer-x", `${x * 100}%`);
      element.style.setProperty("--pointer-y", `${y * 100}%`);
      element.style.setProperty("--tilt-x", `${(0.5 - y) * rotation}deg`);
      element.style.setProperty("--tilt-y", `${(x - 0.5) * rotation}deg`);
      element.dataset.pointerActive = "true";
    });
  }
  function onPointerLeave() {
    window.cancelAnimationFrame?.(pending.current);
    pending.current = 0;
    ref.current?.removeAttribute("data-pointer-active");
    ref.current?.style.removeProperty("--tilt-x");
    ref.current?.style.removeProperty("--tilt-y");
  }
  return { ref, onPointerMove, onPointerLeave };
}
