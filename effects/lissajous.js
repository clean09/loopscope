export default {
  name: "Lissajous Scope",
  author: "Devesh-Yadav10",
  description: "An X/Y oscilloscope trace that glows brighter on the beat.",
  settings: {
    scale: { type: "range", label: "Scale", min: 0.2, max: 1, step: 0.05, default: 0.85 },
    glow: { type: "range", label: "Glow", min: 0, max: 1, step: 0.1, default: 0.6 },
  },
  draw(ctx, frame) {
    const { width, height, waveform, settings, beat, beatPulse } = frame;
    const half = Math.floor(waveform.length / 2);
    if (half < 2) return;

    // Use the smaller dimension so X and Y share the same scale.
    const radius = Math.min(width, height) * 0.44 * settings.scale;
    const strokeWidth = Math.max(0.5, Math.min(2.5, radius * 0.012));
    const pulse = beat ? 1 : beatPulse;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < half; i++) {
      const x = width / 2 + waveform[i] * radius;
      const y = height / 2 - waveform[i + half] * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    // Stroke the same path twice to make a soft glow and a crisp trace.
    if (settings.glow > 0) {
      ctx.lineWidth = strokeWidth * (3 + 3 * pulse);
      ctx.strokeStyle = frame.color("accent", settings.glow * (0.12 + 0.28 * pulse));
      ctx.stroke();
    }
    ctx.lineWidth = strokeWidth * (1 + 0.5 * pulse);
    ctx.strokeStyle = frame.color("primary", 0.6 + 0.4 * pulse);
    ctx.stroke();
  },
};
