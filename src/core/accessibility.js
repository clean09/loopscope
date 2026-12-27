export function updateCurrentEffect(list, id) {
  for (const li of list.children) {
    const active = li.dataset.id === id;
    li.classList.toggle("active", active);
    const button = li.querySelector("button");
    if (active) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
}

export function updatePlayerStatus(track, play, player) {
  const trackText = `${player.index + 1}/${player.files.length} · ${player.title}`;
  if (track.textContent !== trackText) track.textContent = trackText;

  const pressed = String(Boolean(player.playing));
  if (play.getAttribute("aria-pressed") !== pressed) play.setAttribute("aria-pressed", pressed);
}
