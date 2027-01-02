// Voice commands (Listening → Hands-free). Whether something they said is a goodbye, in any language, is for the model to
// tell: it calls the go_away tool. The few plain English words below also count on their own, when they're all that was
// said, so the obvious ones never depend on the model.

export const GO_AWAY = 'go_away';
export const GO_AWAY_DESCRIPTION = 'Sends you away: you hide, and a live call ends. Call it when what they just said is them saying goodbye or telling you to leave, hide or go rest, in whatever language or slang, rude or not ("bye", "see you", "get out of here", "biến đi", "nghỉ đi"). Say one short goodbye in their language along with it. Not for stopping one task or going quiet ("be quiet", "im đi", "câm đi", "tắt tiếng" are about your voice, not leaving), not when they only ask about such words ("how do I say bye in French"), and not about another person or an app.';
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
// A call word, then the name as set: tone marks, spaces and hyphens aside ("Béo béo" is Beobeo, "Bảo bảo" isn't).
// The call word is a greeting, or any short word when that's all that was said with the name. "Name ơi" counts too.
const GREETINGS = ['hey', 'hi', 'e', 'nay'];
const fold = (t) => clean(t).normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
export function callsBack(text, names = []) {
  const who = names.map((n) => fold(n).replace(/[ -]/g, '')).filter(Boolean);
  const words = fold(text).split(/[ -]+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    for (let end = i + 1; end <= Math.min(words.length, i + 3); end++) {
      if (!who.includes(words.slice(i, end).join(''))) continue;
      if (i > 0 && GREETINGS.includes(words[i - 1])) return true;
      if (i === 1 && words[0].length <= 5 && end === words.length) return true;
      if (i === 0 && end === words.length - 1 && words[end] === 'oi') return true;
    }
  }
  return false;
}
// For the model's own judgment of the name (speech to text spells a spoken name every which way): all the app asks is
// that something was said with it, so the name on its own never wakes.
export const saidMore = (text) => clean(text).split(/[ -]+/).filter(Boolean).length >= 2;
export const restPrompt = (names) => `You are resting: they sent you away. Stay silent, whatever you hear: never speak, answer or comment. Your only job is to notice them calling you back by name. Your name is ${names.join(' or ')} (judge by sound: an accent or speech to text may write it differently, but a different word that only rhymes with it is not your name). Call ${COME_BACK} only when they address you by that name to bring you back ("hey ${names[0]}", "ê ${names[0]}", "này ${names[0]}", "${names[0]} ơi"). Not for talk with other people, a phone call, music or a film, and not when the name is only mentioned.`;

// Mute by voice (Speaking): the app acts on these itself, without waiting for the model. Only the whole of what was said
// counts, so "turn off the speaker" or "say that in Vietnamese again" is left to the model. vi: answer in Vietnamese.
const QUIET = { en: ['be quiet', 'shut up', 'stop talking', 'mute yourself', 'mute', 'quiet'], vi: ['im đi', 'im lặng đi', 'im mồm đi', 'im mẹ đi', 'câm đi', 'câm mồm đi', 'câm mẹ đi', 'đừng nói nữa', 'tắt tiếng mày đi', 'tắt tiếng của mày đi', 'mày tắt tiếng đi'] };
const SPEAK = { en: ['unmute', 'unmute yourself', 'talk again', 'speak again', 'you can talk again', 'turn your voice back on'], vi: ['bật tiếng lại', 'bật tiếng lại đi', 'bật tiếng mày lại', 'bật tiếng mày lên', 'nói có tiếng lại đi', 'mày nói lại có tiếng được không'] };
const YES = ['yes', 'yeah', 'yep', 'sure', 'ok', 'okay', 'confirm', 'do it', 'đồng ý', 'mình đồng ý', 'xác nhận', 'được', 'ừ', 'ừm', 'có', 'chắc chắn', 'bật đi'];
const NO = ['no', 'nope', 'cancel', 'không', 'không đồng ý', 'không cần', 'khỏi', 'thôi', 'đừng', 'đừng bật', 'đừng bật nữa', 'không đâu', 'không bật', 'không muốn', 'không cần đâu', 'thôi khỏi', 'khỏi đi', 'hông', 'hổng', 'ko', 'khum'];
const AROUND = ['ok', 'okay', 'ừ', 'ừm', 'hey', 'please', 'now', 'thôi', 'ê', 'này', 'mày', 'bạn', 'được rồi', 'đi', 'nhé', 'nha', 'nhá', 'ạ', 'giúp mình', 'cho mình', 'cho tao', 'đi nào', 'được không', 'giùm'];

function whole(text, list, names) {
  const around = any([...AROUND, ...names.map(clean).filter(Boolean)]);
  return new RegExp(`^(?:(?:${around}) )*(?:${any(list)})(?: (?:${around}|${any(list)}))*$`, 'u').test(clean(text));
}
/** { want: 'quiet' | 'speak', vi } when all that was said is one of those, else null. */
export function voiceSwitch(text, names = []) {
  for (const [want, lists] of [['quiet', QUIET], ['speak', SPEAK]]) {
    for (const lang of ['en', 'vi']) if (whole(text, lists[lang], names)) return { want, vi: lang === 'vi' };
  }
  return null;
}
export const saysYes = (text, names = []) => whole(text, YES, names);
export const saysNo = (text, names = []) => whole(text, NO, names);
