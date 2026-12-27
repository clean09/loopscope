import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { updateCurrentEffect, updatePlayerStatus } from "../src/core/accessibility.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function effectItem(id) {
  const attributes = new Map();
  const button = {
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
    getAttribute: (name) => attributes.get(name) ?? null,
  };
  return {
    dataset: { id },
    active: false,
    classList: {
      toggle(name, active) {
        assert.equal(name, "active");
        this.item.active = active;
      },
      item: null,
    },
    button,
    querySelector: () => button,
    attributes,
  };
}

function trackElement() {
  let text = "";
  let writes = 0;
  return {
    get textContent() { return text; },
    set textContent(value) { text = value; writes++; },
    get writes() { return writes; },
  };
}

test("the selected effect alone is current and keeps the active styling", () => {
  const items = [effectItem("bars"), effectItem("fire")];
  for (const item of items) item.classList.item = item;

  updateCurrentEffect({ children: items }, "fire");

  assert.equal(items[0].active, false);
  assert.equal(items[0].button.getAttribute("aria-current"), null);
  assert.equal(items[1].active, true);
  assert.equal(items[1].button.getAttribute("aria-current"), "true");

  updateCurrentEffect({ children: items }, "bars");
  assert.equal(items[0].button.getAttribute("aria-current"), "true");
  assert.equal(items[1].button.getAttribute("aria-current"), null);
});

test("playback updates announce track changes only and expose the pressed state", () => {
  const track = trackElement();
  const attributes = new Map([["aria-pressed", "false"]]);
  const play = {
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, value),
  };
  const player = { index: 0, files: ["one.mp3", "two.mp3"], title: "one", playing: false };

  updatePlayerStatus(track, play, player);
  assert.equal(track.textContent, "1/2 · one");
  assert.equal(track.writes, 1);
  assert.equal(attributes.get("aria-pressed"), "false");

  player.playing = true;
  updatePlayerStatus(track, play, player);
  assert.equal(track.writes, 1);
  assert.equal(attributes.get("aria-pressed"), "true");

  player.index = 1;
  player.title = "two";
  updatePlayerStatus(track, play, player);
  assert.equal(track.textContent, "2/2 · two");
  assert.equal(track.writes, 2);
});

test("the page marks track status and keeps play's stable toggle name", () => {
  const html = fs.readFileSync(path.join(root, "src/index.html"), "utf8");
  assert.match(html, /id="track" role="status"/);
  assert.match(html, /id="play"[^>]*aria-label="Playback"[^>]*aria-pressed="false"/);
});

test("effect decorations are hidden while load failures retain an accessible name", () => {
  const main = fs.readFileSync(path.join(root, "src/main.js"), "utf8");
  assert.match(main, /class="n" aria-hidden="true"/);
  assert.match(main, /e\.error \? "" : ' aria-hidden="true"'/);
  assert.match(main, /setAttribute\("aria-label", `\$\{name\}, failed to load`\)/);
});
