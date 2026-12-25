// Run with: node tests/typing.test.js   (no packages needed)
const fs = require('fs'), path = require('path'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');

eval(read('keyboard.js') + read('lessons.js') + read('generator.js') + `
  // 1. Each lesson only asks for keys that have been taught by then
  const id = k => k.c + k.sh, taught = new Set(['Space0']);
  LESSONS.forEach((l, i) => {
    l.keys.forEach(c => keys(c).forEach(k => taught.add(id(k))));
    l.words.forEach(w => keys(w).forEach(k =>
      assert(taught.has(id(k)), 'lesson ' + (i + 1) + ': ' + w + ' needs ' + k.ch)));
  });

  // 2. Text -> Bijoy keys -> text gives back the original word
  const all = [...FACTS, ...WHEN, ...WHO, ...DOES, ...TEXTS.map(t => t[1]), ...LESSONS.flatMap(l => l.words),
    'কর্মী ধর্মের সর্বোচ্চ কেন্দ্র শক্তি স্ত্রী ঔষধ ঐক্য বিশ্বে সন্ধ্যা'];
  let n = 0;
  all.forEach(t => fix(t).split(' ').forEach(w => { assert.strictEqual(compose(keys(w)), w); n++; }));
  console.log('OK: ' + LESSONS.length + ' lessons, ' + n + ' words');
`);
