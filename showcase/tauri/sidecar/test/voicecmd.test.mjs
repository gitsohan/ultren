// Voice commands: goodbye is only goodbye when it's all that was said.
import assert from 'node:assert/strict';
import { saysGoodbye } from '../voicecmd.mjs';

for (const t of ['Bye.', 'OK thanks, bye!', 'Goodbye', 'bye bye now', 'bye Jarvis', 'Hey Friday, goodbye'])
  assert.ok(saysGoodbye(t, ['Jarvis', 'Friday']), t);
// Everything else is the model's call (the go_away tool).
for (const t of ['How do I say bye in French?', 'Tạm biệt tiếng Anh là gì?', 'Đừng đi', ''])
  assert.ok(!saysGoodbye(t, ['Jarvis']), t);
console.log('voice command tests: passed');

const { callsBack } = await import('../voicecmd.mjs');
for (const t of ['Hey Jarvis', 'Ê Friday, quay lại đi', 'Này Jarvis!', 'ừ hey jarvis', 'Yo, Jarvis!', 'Jarvis ơi']) assert.ok(callsBack(t, ['Jarvis', 'Friday']), t);
for (const t of ['Jarvis', 'Jarvis is a film character', 'Hey there', 'quay lại', '']) assert.ok(!callsBack(t, ['Jarvis']), t);
for (const t of ['Hey Beobeo', 'Ê beo beo', 'Này Béo béo', 'Hey Beo-beo']) assert.ok(callsBack(t, ['Beobeo']), t);
for (const t of ['Beobeo', 'Hey Bảo Bảo', 'Ê Bếu bếu', 'Hey Sarah']) assert.ok(!callsBack(t, ['Beobeo']), t);

const { voiceSwitch, saysNo, saysYes } = await import('../voicecmd.mjs');
for (const t of ['Be quiet.', 'Shut up!', 'Im đi', 'Mày câm đi', 'Thôi im mẹ đi', 'Tắt tiếng mày đi', 'Jarvis, im đi']) assert.equal(voiceSwitch(t, ['Jarvis'])?.want, 'quiet', t);
for (const t of ['Unmute', 'Talk again please', 'Bật tiếng lại đi', 'Bật tiếng mày lại']) assert.equal(voiceSwitch(t)?.want, 'speak', t);
for (const t of ['Tắt loa đi', 'Tắt mic', 'Tắt tiếng máy đi', 'Mute the Mac', 'Nói lại đi', 'Mày nói lại đi', 'Thử nói lại coi', 'How do I say shut up in French', 'im', '']) assert.equal(voiceSwitch(t), null, t);
for (const t of ['Đồng ý', 'Ừ bật đi', 'Yes please', 'Xác nhận nhé']) assert.ok(saysYes(t), t);
for (const t of ['Không', 'No', 'Đừng']) assert.ok(!saysYes(t), t);

for (const t of ['Không không không', 'Không đâu', 'Thôi không, khỏi đi', 'Hông nha']) assert.ok(saysNo(t) && !saysYes(t), t);
assert.ok(saysNo('Không.') && saysNo('no') && !saysNo('không biết mấy giờ rồi'));

const { saidMore } = await import('../voicecmd.mjs');
assert.ok(saidMore('Ê Rô mi') && saidMore('Hey, Gia vít!'));
assert.ok(!saidMore('Jarvis.') && !saidMore(''));
