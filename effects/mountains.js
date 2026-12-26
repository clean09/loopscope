const historySize = 40;

export default {
  name: "Spectrum Mountains",
  author: "Devesh-Yadav10",
  description: "Layers of spectrum ridges scroll toward the horizon like a mountain landscape.",
  settings: {
    height: { type: "range", label: "Mountain height", min: 0.5, max: 1.5, step: 0.1, default: 1 },
  },
  draw(ctx, frame) {
    const { width, height, spectrum, settings, state } = frame;
    if (spectrum.length < 2 || width <= 0 || height <= 0) return;

    // Copy the spectrum: the audio analyzer can reuse its input arrays.
    const history = state.history ??= [];
    history.push(Float32Array.from(spectrum));
    if (history.length > historySize) history.shift();

    ctx.lineJoin = "round";
    for (let i = 0; i < history.length; i++) {
      const bands = history[i];
      const age = history.length - 1 - i;
      const near = 1 - age / (historySize - 1);
      const span = width * (0.35 + near * 0.6);
      const left = (width - span) / 2;
      const base = height * (0.36 + near * 0.58);
      const amplitude = height * (0.08 + near * 0.2) * settings.height;

      // Retain the ridge path for a separate outline, then fill its base.
      ctx.beginPath();
      for (let band = 0; band < bands.length; band++) {
        const x = left + band * span / (bands.length - 1);
        const level = Math.min(1, Math.max(0, bands[band]));
        const y = base - level * amplitude;
        if (band === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = frame.color("accent", 0.12 + 0.64 * near);
      ctx.lineWidth = 0.5 + near;
      ctx.stroke();
      ctx.lineTo(left + span, base);
      ctx.lineTo(left, base);
      ctx.closePath();
      ctx.fillStyle = frame.color("primary", 0.12 + 0.6 * near);
      ctx.fill();
    }
  },
};
