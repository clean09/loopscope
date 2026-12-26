import test from "node:test";
import assert from "node:assert/strict";
import { FilePlayer } from "../src/core/audio-source.js";

class FakeAudio extends EventTarget {
  constructor() {
    super();
    this.paused = true;
    this.currentTime = 0;
    this.error = null;
    this.playCalls = [];
  }
  set src(value) {
    this.source = value;
    this.error = null;
    this.paused = true;
    this.currentTime = 0;
  }
  get src() { return this.source; }
  play() {
    this.paused = false;
    return new Promise((resolve, reject) => this.playCalls.push({ resolve, reject }));
  }
  pause() {
    this.paused = true;
    this.dispatchEvent(new Event("pause"));
  }
  removeAttribute() { this.src = ""; }
  fail() {
    this.error = { code: 4 };
    this.dispatchEvent(new Event("error"));
  }
  succeed() { this.dispatchEvent(new Event("playing")); }
}

function fixture(t, names) {
  const original = globalThis.Audio;
  globalThis.Audio = FakeAudio;
  t.after(() => { globalThis.Audio = original; });
  const ctx = { destination: {}, createMediaElementSource: () => ({ connect() {} }) };
  // These empty file objects are only identifiers; no audio is decoded.
  const player = new FilePlayer(ctx, {}, names.map(name => new File([], name)));
  t.after(() => player.stop());
  return player;
}

test("a failed track is skipped and named", t => {
  const p = fixture(t, ["a.mp3", "b.mp3", "c.mp3"]);
  const messages = [];
  p.onSkip = message => messages.push(message);
  p.audio.succeed();
  p.next();
  p.audio.fail();
  assert.equal(p.title, "c");
  assert.match(messages[0], /b\.mp3/);
  assert.equal(p.audio.playCalls.length, 3);
});

test("all failed tracks stop after one pass, even with shuffle", t => {
  const p = fixture(t, ["a.mp3", "b.mp3"]);
  p.shuffle = true;
  p.audio.fail();
  p.audio.fail();
  assert.equal(p.playing, false);
  assert.match(p.errorMessage, /No playable music files/);
  assert.equal(p.audio.playCalls.length, 2);
  p.audio.fail();
  assert.equal(p.audio.playCalls.length, 2);
});

test("a successful track resets the consecutive failure count", t => {
  const p = fixture(t, ["a.mp3", "b.mp3"]);
  p.audio.fail();
  p.audio.succeed();
  p.audio.fail();
  assert.equal(p.title, "a");
  assert.equal(p.audio.playCalls.length, 3);
  assert.equal(p.playing, true);
});

test("an unsupported play rejection skips once; a stale rejection is ignored", async t => {
  const p = fixture(t, ["a.mp3", "b.mp3", "c.mp3"]);
  const first = p.audio.playCalls[0];
  p.audio.fail();
  first.reject(new DOMException("Unsupported", "NotSupportedError"));
  await Promise.resolve();
  assert.equal(p.title, "b");
  p.audio.playCalls[1].reject(new DOMException("Unsupported", "NotSupportedError"));
  await Promise.resolve();
  assert.equal(p.title, "c");
  assert.equal(p.audio.playCalls.length, 3);
});

test("autoplay denial does not skip a valid track", async t => {
  const p = fixture(t, ["a.mp3", "b.mp3"]);
  p.audio.playCalls[0].reject(new DOMException("Autoplay blocked", "NotAllowedError"));
  await Promise.resolve();
  assert.equal(p.title, "a");
  assert.equal(p.audio.playCalls.length, 1);
});

test("stop ignores late errors and play rejections", async t => {
  const p = fixture(t, ["a.mp3", "b.mp3"]);
  p.stop();
  p.audio.fail();
  p.audio.playCalls[0].reject(new DOMException("Unsupported", "NotSupportedError"));
  await Promise.resolve();
  assert.equal(p.playing, false);
  assert.equal(p.audio.playCalls.length, 1);
});

test("play can explicitly retry after all files failed", t => {
  const p = fixture(t, ["a.mp3"]);
  p.audio.fail();
  assert.equal(p.playing, false);
  p.toggle();
  p.audio.succeed();
  assert.equal(p.playing, true);
  assert.equal(p.audio.playCalls.length, 2);
});
