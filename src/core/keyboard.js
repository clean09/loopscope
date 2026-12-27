// Keep global shortcuts out of the way of browser shortcuts and native controls.
export function handlePanelShortcut(event, togglePanel, player, effectNavigation = {}) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) return;
  const target = event.target;
  if (target?.isContentEditable || target?.closest?.("input, select, textarea")) return;

  if (event.key === "h" || event.key === "H") {
    togglePanel();
  } else if (event.key === "f" || event.key === "F") {
    if (!effectNavigation.startScreenVisible) effectNavigation.toggleFullscreen?.();
  } else if (event.key === " " && player && !target?.closest?.("button, a, summary, [role=button]")) {
    event.preventDefault();
    player.toggle();
  } else if (!effectNavigation.startScreenVisible && typeof effectNavigation.selectEffect === "function") {
    const { effects = [], selectedEffectId, selectEffect } = effectNavigation;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      if (!effects.length) return;
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const currentIndex = effects.findIndex((effect) => effect.id === selectedEffectId);
      const startIndex = currentIndex < 0 && direction < 0 ? 0 : currentIndex;
      for (let step = 1; step <= effects.length; step++) {
        const index = (startIndex + direction * step + effects.length) % effects.length;
        const effect = effects[index];
        if (effect.effect && !effect.error) {
          selectEffect(effect.id);
          return;
        }
      }
    } else if (/^[1-9]$/.test(event.key)) {
      const effect = effects[Number(event.key) - 1];
      if (effect) selectEffect(effect.id);
    }
  }
}
