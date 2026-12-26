const colors = ["primary", "secondary", "accent"];
const trailDuration = 0.24;

// Reflect the position even if a frame covers more than one crossing.
function bounce(position, direction, distance, limit) {
  if (limit <= 0) return [0, direction];
  const period = 2 * limit;
  const next = Math.max(0, Math.min(limit, position)) + direction * distance;
  const wrapped = ((next % period) + period) % period;
  if (wrapped === 0) return [0, 1];
  if (wrapped === limit) return [limit, -1];
  return wrapped < limit
    ? [wrapped, direction]
    : [period - wrapped, -direction];
}

export default {
  name: "Beat Bounce",
  author: "Devesh-Yadav10",
  description: "A bouncing square changes theme color and leaves a short trail on each beat.",
  settings: {
    size: { type: "range", label: "Size", min: 0.5, max: 2, step: 0.1, default: 1 },
    speed: { type: "range", label: "Speed", min: 0.5, max: 2, step: 0.1, default: 1 },
  },
  draw(ctx, frame) {
    const { width, height, dt, beat, settings, state } = frame;
    const side = Math.min(width, height, Math.max(1, Math.min(width, height) * 0.07 * settings.size));
    const maxX = width - side;
    const maxY = height - side;
    if (state.x === undefined) {
      Object.assign(state, {
        x: maxX / 2, y: maxY / 2, dx: 1, dy: 1,
        color: 0, trail: [], pulse: 0,
      });
    }
    if (state.width !== width || state.height !== height || state.side !== side) {
      state.trail = [];
      state.width = width;
      state.height = height;
      state.side = side;
    }

    const speed = Math.min(width, height) * 0.6 * settings.speed;
    [state.x, state.dx] = bounce(state.x, state.dx, speed * dt, maxX);
    [state.y, state.dy] = bounce(state.y, state.dy, speed * dt * 0.73, maxY);

    if (beat) {
      state.color = (state.color + 1) % colors.length;
      state.pulse = trailDuration;
    } else {
      state.pulse = Math.max(0, state.pulse - dt);
    }

    for (const point of state.trail) point.age += dt;
    state.trail = state.trail.filter((point) => point.age < trailDuration);
    if (state.pulse > 0) {
      for (const point of state.trail) {
        ctx.fillStyle = frame.color(colors[state.color], 0.45 * (1 - point.age / trailDuration));
        ctx.fillRect(point.x, point.y, side, side);
      }
    }
    state.trail.push({ x: state.x, y: state.y, age: 0 });
    if (state.trail.length > 24) state.trail.shift();

    ctx.fillStyle = frame.color(colors[state.color]);
    ctx.fillRect(state.x, state.y, side, side);
  },
};
