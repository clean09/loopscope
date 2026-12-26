// Keep global shortcuts out of the way of browser shortcuts and native controls.
export function handlePanelShortcut(event, togglePanel, player, toggleFullscreen) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) return;
  const target = event.target;
  if (target?.isContentEditable || target?.closest?.("input, select, textarea")) return;

  if (event.key === "h" || event.key === "H") {
    togglePanel();
  } else if (event.key === "f" || event.key === "F") {
    toggleFullscreen?.();
  } else if (event.key === " " && player && !target?.closest?.("button, a, summary, [role=button]")) {
    event.preventDefault();
    player.toggle();
  }
}
