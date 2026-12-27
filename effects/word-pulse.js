export default {
  name: "Word Pulse",
  author: "Devesh-Yadav10",
  description: "A bold word pulses with the bass and lights up in the accent color on beats.",
  settings: {
    word: { type: "select", label: "Word", options: ["BEAT", "DANCE", "FEEL", "MOVE", "VIBE", "ENERGY"], default: "VIBE" },
  },
  draw(ctx, frame) {
    const { width, height, bass, beat, beatPulse, settings } = frame;
    if (width <= 0 || height <= 0) return;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 100px system-ui, sans-serif";
    const metrics = ctx.measureText(settings.word);
    // Measure at a reference size and reserve margin on both axes, including
    // overhangs when a font supplies actual glyph bounds.
    const textWidth = Math.max(1, metrics.width,
      2 * (metrics.actualBoundingBoxLeft || 0), 2 * (metrics.actualBoundingBoxRight || 0));
    const textHeight = Math.max(100,
      2 * (metrics.actualBoundingBoxAscent || 0), 2 * (metrics.actualBoundingBoxDescent || 0));
    const maxSize = 100 * Math.min(width * 0.9 / textWidth, height * 0.8 / textHeight);
    const size = maxSize * (0.55 + 0.45 * Math.max(0, Math.min(1, bass)));
    ctx.font = `900 ${size}px system-ui, sans-serif`;
    ctx.fillStyle = frame.color(beat || beatPulse > 0.5 ? "accent" : "primary");
    ctx.fillText(settings.word, width / 2, height / 2, width * 0.9);
    ctx.restore();
  },
};
