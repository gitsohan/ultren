// The wake word's name: Jarvis ("Hey Jarvis"), or one the user picks ("Hey Friday"). The voice helper
// (voice/main.swift, WakeWord.setName) applies the same rule; this one turns a typed name into one to save, or says
// why not, before it gets that far.
export const DEFAULT_WAKE_NAME = 'Jarvis';
// Until they choose one, the name is the character's (Appearance), in one word.
const LOOK_CALLS = { jarvis: 'Jarvis', classic: 'Roamie', glayos: 'Glay', ultren: 'Ultren', anime: 'Mika', sarah: 'Sarah', adrian: 'Adrian', rita: 'Rita' };
// Words people say all the time: as a wake name, "Hey there"-style chatter would wake Jarvis.
const COMMON = new Set(['hello', 'there', 'okay', 'yeah', 'thanks', 'sorry', 'right', 'what', 'this', 'that', 'with', 'have',
  'just', 'like', 'about', 'would', 'could', 'really', 'maybe', 'guys', 'everyone', 'everybody', 'buddy', 'listen', 'look',
  'siri', 'alexa', 'google']);

/** Typed text → { ok: true, name } (name '' means the character's own, `own`) or { ok: false, why }. */
export function cleanWakeName(raw, own = DEFAULT_WAKE_NAME) {
  const t = String(raw ?? '').trim().replace(/^(hey|hi)[\s,]+/i, '');
  if (!t || t.toLowerCase() === own.toLowerCase()) return { ok: true, name: '' };
  if (/\s/.test(t)) return { ok: false, why: 'Just one word, please, like Friday.' };
  const w = t.replace(/[^\p{L}]/gu, '');
  if (w.length !== t.length) return { ok: false, why: 'Letters only, please.' };
  if (w.length < 4) return { ok: false, why: 'At least 4 letters, so it isn\'t heard by mistake.' };
  if (w.length > 20) return { ok: false, why: 'That\'s a bit long. 20 letters at most.' };
  if (COMMON.has(w.toLowerCase())) return { ok: false, why: `"${w}" comes up in everyday talk (or wakes another assistant), so I'd wake by mistake. Pick a name.` };
  return { ok: true, name: w[0].toUpperCase() + w.slice(1).toLowerCase() };
}

export const wakeName = (config) => config?.wakeName || LOOK_CALLS[config?.look] || DEFAULT_WAKE_NAME;
