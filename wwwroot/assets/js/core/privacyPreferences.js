export const VERSION = '2026-12-10-v1';
export const KEY = 'dc_privacy_preferences';
export const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
export function readPreferences(storage, now = Date.now()) {
    try {
        const v = JSON.parse(storage.getItem(KEY));
        if (v?.version === VERSION && typeof v.maps === 'boolean' &&
            Number.isFinite(v.at) && v.at <= now && now - v.at < MAX_AGE) return v;
    } catch { /* Missing or blocked storage must never grant consent. */ }
    return null;
}
export function savePreferences(storage, maps, now = Date.now()) {
    const value = { version: VERSION, maps: maps === true, at: now };
    try { storage.setItem(KEY, JSON.stringify(value)); } catch { /* session-only choice */ }
    return value;
}
let ephemeral = null;
export function preferences() {
    try { return readPreferences(window.localStorage) ?? ephemeral; } catch { return ephemeral; }
}
export function choosePreferences(maps) {
    try { ephemeral = savePreferences(window.localStorage, maps); }
    catch { ephemeral = { version: VERSION, maps: maps === true, at: Date.now() }; }
    document.dispatchEvent(new CustomEvent('dc:privacy-change', { detail: ephemeral }));
    return ephemeral;
}
