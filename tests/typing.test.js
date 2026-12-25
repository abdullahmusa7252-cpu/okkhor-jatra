// Run with: node tests/typing.test.js   (no packages needed)
const fs = require('fs'), path = require('path'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');

eval(read('keyboard.js') + read('lessons.js') + read('generator.js') + read('drill.js') + read('rain.js') + `
  // 1. Each lesson only asks for keys that have been taught by then
  const id = k => k.c + k.sh, taught = new Set(['Space0']);
  LESSONS.forEach((l, i) => {
    l.keys.forEach(c => keys(c).forEach(k => taught.add(id(k))));
    l.words.forEach(w => keys(w).forEach(k =>
      assert(taught.has(id(k)), 'lesson ' + (i + 1) + ': ' + w + ' needs ' + k.ch)));
  });

  // 2. Text -> Bijoy keys -> text gives back the original word
  const bank = Object.values(BANK).flatMap(b => [...b.when, ...b.who, ...b.does, ...b.facts]);
  const all = [...bank, ...LESSONS.flatMap(l => l.words),
    'কর্মী ধর্মের সর্বোচ্চ কেন্দ্র শক্তি স্ত্রী ঔষধ ঐক্য বিশ্বে সন্ধ্যা'];
  let n = 0;
  all.forEach(t => fix(t).split(' ').forEach(w => { assert.strictEqual(compose(keys(w)), w); n++; }));

  // 3. Every difficulty and length builds a paragraph; easy has no joined letters
  for (const level in BANK) for (const size in LENGTHS) for (let i = 0; i < 200; i++) {
    const p = makeParagraph(level, size);
    assert(p.length >= LENGTHS[size]);
    if (level === 'easy') assert(!p.includes('\\u09CD'), 'joined letter in easy: ' + p);
  }
  for (const level in BANK) for (const n of [5, 25, 500]) assert.strictEqual(makeWords(level, n).split(' ').length, n);
  // 4. "Let's type" lines only use keys taught by that lesson, and compose correctly
  const seen = new Set(['Space0']);
  LESSONS.forEach((l, i) => {
    l.keys.forEach(c => keys(c).forEach(k => seen.add(id(k))));
    for (let r = 0; r < 200; r++) drillLines(i).forEach(line => {
      assert(line && !line.includes('undefined'), 'lesson ' + (i + 1) + ': bad line ' + line);
      keys(line).forEach(k => assert(seen.has(id(k)), 'lesson ' + (i + 1) + ': ' + line + ' needs ' + k.ch));
      line.split(' ').forEach(w => assert.strictEqual(compose(keys(w)), w));
    });
  });
  // 5. Everything the rain can drop has real keys and composes back to itself
  const drops = [...RAIN.letters, ...RAIN.signs, ...RAIN.symbols, ...rainWords()];
  drops.forEach(d => {
    keys(d).forEach(k => assert(k.c, 'no key for ' + k.ch + ' in ' + d));
    assert.strictEqual(fix(compose(keys(d))), fix(d));
  });
  console.log('rain: ' + drops.length + ' different drops');
  console.log('OK: ' + LESSONS.length + ' lessons, ' + n + ' words');
`);
