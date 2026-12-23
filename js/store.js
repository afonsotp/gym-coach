// Saves everything on this phone. Nothing is sent anywhere.
import { AREAS, CLASS_AREAS } from './coach.js';

const KEY = 'gym-coach';
export const emptyState = () => ({ app: 'gym-coach', version: 1, entries: [], lifts: {}, active: null, seen: {}, lastBackup: null });

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isDate = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v));
const isId = v => typeof v === 'string' && /^[\w-]+$/.test(v);
const isNum = v => v === null || (typeof v === 'number' && Number.isFinite(v));
const isItem = i => isObject(i) && isId(i.exId) && isId(i.slot) && Array.isArray(i.sets)
  && i.sets.every(s => isObject(s) && isNum(s.kg) && isNum(s.reps) && typeof s.done === 'boolean');

function isEntry(e) {
  if (!isObject(e) || !isId(e.id) || !isDate(e.date) || !['planned', 'done'].includes(e.status)) return false;
  if (e.kind === 'class') return Object.hasOwn(CLASS_AREAS, e.type);
  if (e.kind === 'gym' && e.status === 'planned') return true;
  if (e.kind === 'gym') return Object.hasOwn(CLASS_AREAS, e.focus) && Array.isArray(e.areas) && e.areas.every(a => AREAS.includes(a)) && Array.isArray(e.items) && e.items.every(isItem);
  return e.kind === 'run';
}

// index: -1 is the warm-up, items.length is the summary.
const isActive = a => a === null || (isObject(a) && isDate(a.date) && ['full', 'upper', 'lower'].includes(a.focus)
  && Array.isArray(a.items) && a.items.length > 0 && a.items.every(isItem) && Number.isInteger(a.index) && a.index >= -1 && a.index <= a.items.length);

export function parseBackup(text) {
  const s = JSON.parse(text);
  const good = isObject(s) && s.app === 'gym-coach' && s.version === 1
    && Array.isArray(s.entries) && s.entries.every(isEntry)
    && isObject(s.lifts) && Object.entries(s.lifts).every(([k, v]) => isId(k) && isObject(v) && isNum(v.kg) && typeof v.message === 'string')
    && isActive(s.active ?? null);
  if (!good) throw new Error('Not a Gym Coach backup');
  return { ...emptyState(), ...s };
}

export function load(storage) {
  const text = storage.getItem(KEY);
  if (text === null) return emptyState();
  try { return parseBackup(text); } catch {
    try { storage.setItem(KEY + '-damaged', text); } catch { /* storage full: nothing more to do */ }
    return emptyState();
  }
}

export function save(storage, state) {
  try { storage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}
