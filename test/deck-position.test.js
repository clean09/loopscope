import assert from "node:assert/strict";
import test from "node:test";
import { clampDeckPosition, makeDeckDraggable } from "../src/core/deck-position.js";

function fixture({ saved = null, width = 1024, height = 768, hidden = false } = {}) {
  const listeners = new Map();
  const viewport = {
    innerWidth: width, innerHeight: height,
    matchMedia: () => ({ get matches() { return viewport.innerWidth <= 640; } }),
    addEventListener: (name, callback) => listeners.set(name, callback),
  };
  const style = { removeProperty(name) { delete this[name]; } };
  const deck = {
    hidden, style,
    getBoundingClientRect: () => ({
      left: parseFloat(style.left) || 0, top: parseFloat(style.top) || 0,
      width: 300, height: 500,
    }),
  };
  const handlers = new Map();
  let captured = null;
  const bar = {
    addEventListener: (name, callback) => handlers.set(name, callback),
    setPointerCapture: (id) => { captured = id; },
    hasPointerCapture: (id) => captured === id,
    releasePointerCapture: () => { captured = null; },
  };
  const writes = [];
  const storage = {
    getItem: () => saved,
    setItem: (_key, value) => writes.push(JSON.parse(value)),
  };
  const refresh = makeDeckDraggable(deck, bar, viewport, storage);
  const resize = (w, h) => {
    viewport.innerWidth = w;
    viewport.innerHeight = h;
    listeners.get("resize")();
  };
  const pointer = (name, args = {}) => handlers.get(name)({
    pointerId: 1, button: 0, isPrimary: true, clientX: 10, clientY: 10,
    pointerType: "touch", target: { closest: () => null }, ...args,
  });
  return { deck, style, writes, refresh, resize, pointer, captured: () => captured };
}

test("a saved position off-screen is clamped when the hidden deck becomes visible", () => {
  const f = fixture({ saved: '{"x":1600,"y":900}', hidden: true });
  assert.equal(f.style.left, undefined);
  f.deck.hidden = false;
  f.refresh();
  assert.equal(f.style.left, "724px");
  assert.equal(f.style.top, "268px");
  assert.deepEqual(f.writes, []);
});

test("a narrower window keeps the entire deck inside when it fits", () => {
  const f = fixture({ saved: '{"x":700,"y":200}' });
  f.resize(800, 600);
  assert.equal(f.style.left, "500px");
  assert.equal(f.style.top, "100px");
  assert.deepEqual(clampDeckPosition(30, 30, 300, 500, 200, 300), { x: 0, y: 0 });
});

test("phone docking clears inline positioning and does not overwrite the desktop position", () => {
  const f = fixture({ saved: '{"x":400,"y":120}' });
  f.resize(390, 844);
  assert.equal(f.style.left, undefined);
  assert.equal(f.style.top, undefined);
  f.pointer("pointerdown");
  f.pointer("pointermove", { clientX: 200, clientY: 400 });
  f.pointer("pointerup");
  assert.deepEqual(f.writes, []);
  f.resize(1024, 768);
  assert.equal(f.style.left, "400px");
  assert.equal(f.style.top, "120px");
});

test("a phone opened with a saved position remains docked", () => {
  const f = fixture({ saved: '{"x":1600,"y":900}', width: 390 });
  assert.equal(f.style.left, undefined);
  assert.equal(f.style.top, undefined);
});

test("touch dragging on a tablet clamps the position and saves once on release", () => {
  const f = fixture({ width: 800, height: 600 });
  f.pointer("pointerdown");
  assert.equal(f.captured(), 1);
  f.pointer("pointermove", { pointerId: 2, clientX: 300, clientY: 100 });
  assert.deepEqual(f.writes, []);
  f.pointer("pointermove", { clientX: 900, clientY: 900 });
  assert.equal(f.style.left, "500px");
  assert.equal(f.style.top, "100px");
  f.pointer("pointerup");
  assert.deepEqual(f.writes, [{ x: 500, y: 100 }]);
  assert.equal(f.captured(), null);
});

test("cancellation and resizing into phone layout end the drag without saving", () => {
  const f = fixture();
  f.pointer("pointerdown");
  f.pointer("pointermove", { clientX: 100, clientY: 100 });
  f.pointer("pointercancel");
  assert.equal(f.captured(), null);
  f.pointer("pointerdown");
  f.resize(400, 800);
  assert.equal(f.captured(), null);
  f.pointer("pointerup");
  assert.deepEqual(f.writes, []);
});

test("invalid saved data and titlebar buttons do not cause a drag", () => {
  const f = fixture({ saved: '{"x":"oops","y":100}' });
  assert.equal(f.style.left, "0px");
  f.pointer("pointerdown", { target: { closest: () => true } });
  f.pointer("pointerdown", { button: 2 });
  assert.equal(f.captured(), null);
  assert.deepEqual(f.writes, []);
});
