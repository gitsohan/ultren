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
for (const t of ['Hey Jarvis', 'Ê Friday, quay lại đi', 'Này Jarvis!', 'ừ hey jarvis']) assert.ok(callsBack(t, ['Jarvis', 'Friday']), t);
for (const t of ['Jarvis is a film character', 'Hey there', 'quay lại', '']) assert.ok(!callsBack(t, ['Jarvis']), t);
