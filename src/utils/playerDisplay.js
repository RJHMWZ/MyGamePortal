const clamp = (value, min, max, fallback) =>
  Number.isFinite(Number(value))
    ? Math.min(max, Math.max(min, Number(value)))
    : fallback;
export function defaultDisplay(game) {
  return {
    width:
      game.displaySize?.width ||
      (game.orientation === "portrait" ? 1080 : 1920),
    height:
      game.displaySize?.height ||
      (game.orientation === "portrait" ? 1920 : 1080),
    zoom: 100,
    stageHeight: 0,
  };
}
export function sanitizeDisplay(input, defaults) {
  return {
    width: Math.round(clamp(input?.width, 240, 3840, defaults.width)),
    height: Math.round(clamp(input?.height, 240, 3840, defaults.height)),
    zoom: clamp(input?.zoom, 50, 150, 100),
    stageHeight:
      input?.stageHeight === 0 ? 0 : clamp(input?.stageHeight, 320, 1080, 0),
  };
}
export const displayStorageKey = (id) => `my-game-portal:display:v1:${id}`;
export function loadDisplay(game) {
  const defaults = defaultDisplay(game);
  if (typeof window === "undefined") return defaults;
  try {
    return sanitizeDisplay(
      JSON.parse(localStorage.getItem(displayStorageKey(game.id))),
      defaults,
    );
  } catch {
    return defaults;
  }
}
export function fitDisplay(area, display, footer = 0) {
  if (area.width <= 0 || area.height <= footer) return { width: 0, height: 0 };
  const scale =
    (Math.min(
      area.width / display.width,
      (area.height - footer) / display.height,
    ) *
      display.zoom) /
    100;
  // Round down subpixels so floating-point overshoot cannot create scrollbars at 100%.
  const pixels = (value) => Math.floor(value * 1000 + 1e-7) / 1000;
  return {
    width: pixels(display.width * scale),
    height: pixels(display.height * scale + footer),
  };
}
