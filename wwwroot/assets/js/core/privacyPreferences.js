export const VERSION = '2026-12-10-v1';
export const KEY = 'dc_privacy_preferences';
export const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
export function validPreferences(v, now = Date.now()) {
    return v?.version === VERSION && typeof v.maps === 'boolean' &&
        Number.isFinite(v.at) && v.at <= now && now - v.at < MAX_AGE ? v : null;
}
export function readPreferences(storage, now = Date.now()) {
    try { return validPreferences(JSON.parse(storage.getItem(KEY)), now); }
    catch { return null; }
}
export function savePreferences(storage, maps, now = Date.now()) {
    const value = { version: VERSION, maps: maps === true, at: now };
    try { storage.setItem(KEY, JSON.stringify(value)); } catch { /* session-only choice */ }
    return value;
}
// A persisted decision must never be revived by an old in-memory copy after
// expiry, storage removal, or a change in another tab. Memory is used only
// when the most recent explicit write could not be persisted.
let ephemeral = null;
export function preferences() {
    try {
        const stored = readPreferences(window.localStorage);
        if (!ephemeral) return stored;
        if (!validPreferences(ephemeral)) { ephemeral = null; return stored; }
        return stored && stored.at >= ephemeral.at ? stored : ephemeral;
    } catch { return validPreferences(ephemeral); }
}
export function choosePreferences(maps) {
    const value = { version: VERSION, maps: maps === true, at: Date.now() };
    try {
        window.localStorage.setItem(KEY, JSON.stringify(value));
        ephemeral = null;
    } catch { ephemeral = value; }
    document.dispatchEvent(new CustomEvent('dc:privacy-change', { detail: value }));
    return value;
}
