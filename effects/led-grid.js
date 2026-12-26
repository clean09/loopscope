export default {
  name: "LED Grid",
  author: "Devesh-Yadav10",
  description: "A pixel equalizer with square LEDs that light up with the spectrum.",
  settings: {
    columns: { type: "range", label: "Columns", min: 8, max: 64, step: 1, default: 32 },
  },
  draw(ctx, frame) {
    const { width, height, spectrum, settings } = frame;
    if (!spectrum.length || width <= 0 || height <= 0) return;

    const columns = Math.min(spectrum.length, Math.max(1, Math.round(settings.columns)));
    // Preserve square LEDs, even on narrow or unusually short canvases.
    const pitch = Math.min(width / columns, height);
    const rows = Math.max(1, Math.min(64, Math.floor(height / pitch)));
    const size = pitch * 0.8;
    const x0 = (width - columns * pitch) / 2 + (pitch - size) / 2;
    const y0 = (height - rows * pitch) / 2 + (pitch - size) / 2;
    const inactive = frame.color("primary", 0.08);
    const low = frame.color("primary", 0.85);
    const mid = frame.color("secondary", 0.85);
    const high = frame.color("accent", 0.95);

    for (let col = 0; col < columns; col++) {
      // Average the bands covered by this column when using a smaller grid.
      const start = Math.floor(col * spectrum.length / columns);
      const end = Math.floor((col + 1) * spectrum.length / columns);
      let sum = 0;
      for (let i = start; i < end; i++) sum += spectrum[i];
      const level = Math.max(0, Math.min(1, sum / (end - start)));
      const lit = Math.floor(level * rows);
      for (let row = 0; row < rows; row++) {
        const heightRatio = (row + 1) / rows;
        ctx.fillStyle = row >= lit ? inactive
          : heightRatio <= 0.6 ? low : heightRatio <= 0.85 ? mid : high;
        ctx.fillRect(x0 + col * pitch, y0 + (rows - 1 - row) * pitch, size, size);
      }
    }
  },
};
