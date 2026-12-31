// Voice commands (Listening → Hands-free). Whether something they said is a goodbye, in any language, is for the model to
// tell: it calls the go_away tool. The few plain English words below also count on their own, when they're all that was
// said, so the obvious ones never depend on the model.

export const GO_AWAY = 'go_away';
export const GO_AWAY_DESCRIPTION = 'Sends you away: you hide, and a live call ends. Call it when what they just said is them saying goodbye or telling you to leave, hide or go rest, in whatever language or slang, rude or not ("bye", "see you", "get out of here", "biến đi", "nghỉ đi"). Say one short goodbye in their language along with it. Not for stopping one task or going quiet, not when they only ask about such words ("how do I say bye in French"), and not about another person or an app.';
const clean = (t) => String(t ?? '').normalize('NFC').toLowerCase().replace(/[’']/g, "'").replace(/[^\p{L}\p{M}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();

const GOODBYES = ['bye', 'bye bye', 'goodbye', 'good bye'];
const BEFORE = ['ok', 'okay', 'alright', 'thanks', 'thank you', 'hey'];
const AFTER = ['now', 'then', 'for now', 'thanks'];

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const any = (list) => [...list].sort((a, b) => b.length - a.length).map(escape).join('|');

/** Whether all that was said is a goodbye. names: what Jarvis is called ("bye Friday"). */
export function saysGoodbye(text, names = []) {
  const who = names.map(clean).filter(Boolean);
  const before = any([...BEFORE, ...who]), after = any([...AFTER, ...who]), bye = any(GOODBYES);
  return new RegExp(`^(?:(?:${before}) )*(?:${bye})(?: (?:${after}|${bye}))*$`, 'u').test(clean(text));
}

// Call back (resting after a goodbye in Live): a listen-only session waits to be called by name. The model tells by meaning
// (the come_back tool); a greeting followed by the name counts on its own too.
export const COME_BACK = 'come_back';
const GREETINGS = ['hey', 'hi', 'ê', 'này'];
export function callsBack(text, names = []) {
  const who = names.map(clean).filter(Boolean);
  return !!who.length && new RegExp(`(?:^| )(?:${any(GREETINGS)}) (?:${any(who)})(?: |$)`, 'u').test(clean(text));
}
export const restPrompt = (names) => `You are resting: they sent you away. Stay silent, whatever you hear: never speak, answer or comment. Your only job is to notice them calling you back by name. Your name is ${names.join(' or ')} (speech may mishear or misspell it). Call ${COME_BACK} only when they address you by that name to bring you back ("hey ${names[0]}", "ê ${names[0]}", "này ${names[0]}", "${names[0]}, quay lại"). Not for talk with other people, a phone call, music or a film, and not when the name is only mentioned.`;
