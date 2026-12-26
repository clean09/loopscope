// Keep the floating deck reachable without disturbing the docked phone layout.
const STORAGE_KEY = "loopscope:deck";

function savedPosition(storage) {
  try {
    const value = JSON.parse(storage.getItem(STORAGE_KEY) || "null");
    if (value && Number.isFinite(value.x) && Number.isFinite(value.y)) return value;
  } catch {
    // Broken or unavailable browser storage should not prevent using the deck.
  }
  return null;
}

export function clampDeckPosition(x, y, width, height, viewportWidth, viewportHeight) {
  return {
    x: Math.max(0, Math.min(x, viewportWidth - width)),
    y: Math.max(0, Math.min(y, viewportHeight - height)),
  };
}

export function makeDeckDraggable(deck, bar, viewport = window, storage = localStorage) {
  const docked = viewport.matchMedia("(max-width: 640px)");
  let position = savedPosition(storage);
  let drag = null;

  function finish(pointerId, save) {
    if (!drag || pointerId !== drag.pointerId) return;
    const moved = drag.moved;
    drag = null;
    if (bar.hasPointerCapture(pointerId)) bar.releasePointerCapture(pointerId);
    if (save && moved && position && !docked.matches) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(position));
      } catch {
        // Dragging remains available even when storage is disabled.
      }
    }
  }

  function refresh() {
    if (docked.matches || deck.hidden) {
      if (drag) finish(drag.pointerId, false);
      if (docked.matches) {
        deck.style.removeProperty("left");
        deck.style.removeProperty("top");
      }
      return;
    }
    const rect = deck.getBoundingClientRect();
    const wanted = position || { x: rect.left, y: rect.top };
    const { x, y } = clampDeckPosition(
      wanted.x, wanted.y, rect.width, rect.height, viewport.innerWidth, viewport.innerHeight,
    );
    Object.assign(deck.style, { left: `${x}px`, top: `${y}px` });
  }

  bar.addEventListener("pointerdown", (e) => {
    if (docked.matches || drag || e.button !== 0 || e.isPrimary === false || e.target.closest?.("button")) return;
    const rect = deck.getBoundingClientRect();
    bar.setPointerCapture(e.pointerId);
    drag = { pointerId: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top, moved: false };
  });
  bar.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.pointerId || docked.matches) return;
    const rect = deck.getBoundingClientRect();
    position = clampDeckPosition(
      e.clientX - drag.dx, e.clientY - drag.dy,
      rect.width, rect.height, viewport.innerWidth, viewport.innerHeight,
    );
    drag.moved = true;
    refresh();
  });
  bar.addEventListener("pointerup", (e) => finish(e.pointerId, true));
  bar.addEventListener("pointercancel", (e) => finish(e.pointerId, false));
  bar.addEventListener("lostpointercapture", (e) => finish(e.pointerId, false));
  viewport.addEventListener("resize", refresh);
  refresh();
  return refresh;
}
