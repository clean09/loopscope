// Settings: config/default-settings.json, overridden by your own settings.json in the project folder.
// The app writes settings.json whenever you change something; you can also edit it by hand.

let current = null, timer = null;

export async function loadSettings() {
  const [defaults, saved] = await Promise.all([fetch("/config/default-settings.json").then((r) => r.json()), fetch("/api/settings").then((r) => r.json()).catch(() => ({}))]);
  current = { ...defaults, ...saved, effects: { ...defaults.effects, ...saved.effects } };
  return current;
}

export function getSettings() {
  return current;
}

/** Changes settings and saves them shortly after (several quick changes are saved once). */
export function updateSettings(patch) {
  Object.assign(current, patch);
  clearTimeout(timer);
  timer = setTimeout(() => fetch("/api/settings", { method: "PUT", body: JSON.stringify(current) }).catch(() => {}), 400);
  return current;
}

export function updateEffectSetting(effectId, key, value) {
  const all = { ...current.effects, [effectId]: { ...current.effects[effectId], [key]: value } };
  return updateSettings({ effects: all });
}
