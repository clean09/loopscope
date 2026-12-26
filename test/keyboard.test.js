import assert from "node:assert/strict";
import test from "node:test";
import { handlePanelShortcut } from "../src/core/keyboard.js";

function dispatch(key, { tags = [], player = true, ...eventProps } = {}) {
  const calls = [];
  const event = {
    key,
    target: {
      closest: (selector) => tags.some((tag) => selector.split(", ").includes(tag)) ? {} : null,
    },
    preventDefault: () => calls.push("preventDefault"),
    ...eventProps,
  };
  handlePanelShortcut(event, () => calls.push("panel"), player ? { toggle: () => calls.push("playback") } : null);
  return calls;
}

test("space on a focused interactive control preserves its native action", () => {
  for (const tag of ["button", "a", "summary", "[role=button]"]) {
    assert.deepEqual(dispatch(" ", { tags: [tag] }), [], tag);
  }
});

test("space on the page toggles playback only if a player exists", () => {
  assert.deepEqual(dispatch(" "), ["preventDefault", "playback"]);
  assert.deepEqual(dispatch(" ", { player: false }), []);
});

test("text inputs and editable regions keep their typing behavior", () => {
  for (const tag of ["input", "select", "textarea"]) {
    assert.deepEqual(dispatch(" ", { tags: [tag] }), [], tag);
    assert.deepEqual(dispatch("h", { tags: [tag] }), [], tag);
  }
  assert.deepEqual(dispatch("h", { target: { isContentEditable: true } }), []);
});

test("modifier combinations and repeated or consumed events are ignored", () => {
  for (const flag of ["ctrlKey", "metaKey", "altKey", "repeat", "defaultPrevented", "isComposing"]) {
    assert.deepEqual(dispatch("h", { [flag]: true }), [], flag);
    assert.deepEqual(dispatch(" ", { [flag]: true }), [], flag);
  }
});

test("plain H toggles the deck once", () => {
  assert.deepEqual(dispatch("h"), ["panel"]);
  assert.deepEqual(dispatch("H"), ["panel"]);
  assert.deepEqual(dispatch("h", { repeat: true }), []);
  assert.deepEqual(dispatch("x"), []);
});

test("plain F toggles fullscreen, but not with modifiers, on repeat or while typing", () => {
  const press = (key, extra = {}) => {
    let count = 0;
    handlePanelShortcut({ key, target: { closest: () => null }, ...extra }, () => {}, null, () => count++);
    return count;
  };
  assert.equal(press("f"), 1);
  assert.equal(press("F"), 1);
  for (const flag of ["ctrlKey", "metaKey", "altKey", "repeat"]) assert.equal(press("f", { [flag]: true }), 0, flag);
  assert.equal(press("f", { target: { closest: () => ({}) } }), 0);
});
