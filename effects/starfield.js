const near = 0.08;

function makeStar(depth = 1) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 0.04 + Math.sqrt(Math.random()) * 0.96;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    z: depth,
    color: Math.random() < 0.2 ? "secondary" : "primary",
  };
}

export default {
  name: "Starfield",
  author: "Devesh-Yadav10",
  description: "Fly through a field of stars that accelerates with the music and stretches on beats.",
  settings: {
    stars: { type: "range", label: "Stars", min: 40, max: 400, step: 20, default: 160 },
    speed: { type: "range", label: "Speed", min: 0.25, max: 3, step: 0.25, default: 1 },
  },
  draw(ctx, frame) {
    const { width, height, dt, volume, beat, settings, state } = frame;
    if (width <= 0 || height <= 0) return;
    const stars = state.stars ??= [];
    const count = Math.round(settings.stars);
    while (stars.length < count) stars.push(makeStar(near + Math.random() * (1 - near)));
    stars.length = count;

    state.streak = beat ? 1 : Math.max(0, (state.streak ?? 0) - dt * 5);
    const advance = (0.12 + 0.85 * volume) * settings.speed * dt;
    const cx = width / 2;
    const cy = height / 2;
    for (let i = 0; i < stars.length; i++) {
      let star = stars[i];
      star.z -= advance;
      if (star.z <= near || Math.abs(star.x / star.z) > 1.05 || Math.abs(star.y / star.z) > 1.05) {
        star = stars[i] = makeStar();
      }

      const dx = star.x * cx / star.z;
      const dy = star.y * cy / star.z;
      const x = cx + dx;
      const y = cy + dy;
      const closeness = 1 - star.z;
      const size = 0.6 + closeness * 2.2;
      const alpha = 0.3 + closeness * 0.7;
      if (state.streak > 0) {
        const length = Math.min(24, Math.hypot(dx, dy) * 0.12) * state.streak;
        const scale = length / (Math.hypot(dx, dy) || 1);
        ctx.strokeStyle = frame.color("accent", alpha);
        ctx.lineWidth = size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - dx * scale, y - dy * scale);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.fillStyle = frame.color(star.color, alpha);
        ctx.beginPath();
        ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },
};
