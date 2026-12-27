const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../caption.js');
test('counting with Malayalam and emoji', () => {
  assert.equal(C.count('മനക്കഥ'), 4);
  assert.equal(C.count('👨‍👩‍👧 ok'), 4);
});
test('tags and mentions', () => {
  assert.deepEqual(C.hashtags('Hi #Oman #കഥ #car_care.'), ['#Oman', '#കഥ', '#car_care']);
  assert.deepEqual(C.mentions('by @yourbusiness, mail a@b.com'), ['@yourbusiness']);
  assert.deepEqual(C.parseTags('car care, #Oman, #oman\n#Dubai #muscat'), ['#carcare', '#Oman', '#Dubai', '#muscat']);
});
test('clean and build', () => {
  assert.equal(C.clean('  Line one  \n\n\n\nLine  two \n\n'), 'Line one\n\nLine two');
  assert.equal(C.clean('a\n\nb', { keepBlank: true }), 'a\n\u2800\nb');
  const r = C.build({ body: 'Brake check tips #cars\n\n\nBook now', tags: ['oman'], extractTags: true, cta: 'Follow for more', tagsInComment: false });
  assert.equal(r.caption, 'Brake check tips\n\nBook now\n\nFollow for more\n\n#oman #cars');
  const c = C.build({ body: 'Hi', tags: ['#a', '#b'], tagsInComment: true }); assert.equal(c.caption, 'Hi'); assert.equal(c.comment, '#a #b');
  assert.equal(C.build({ body: 'Hi', tags: ['x'], dots: true }).caption, 'Hi\n.\n.\n.\n#x');
});
test('checks, fold, styled', () => {
  const tags = Array.from({ length: 31 }, (_, i) => '#t' + i).join(' ');
  const k = C.check('Hi ' + tags, '', 'instagram'); assert.equal(k.ok, false); assert.match(k.issues[0], /30 hashtags; you have 31/);
  assert.equal(C.check('x'.repeat(281), '', 'x').issues[0], 'Too long for X post: 281 of 280 characters.');
  assert.equal(C.fold('short', 'instagram'), 'short');
  assert.ok(C.fold('a'.repeat(200), 'instagram').endsWith('… more'));
  assert.equal(C.styled('Ab1', 'bold'), '𝐀𝐛𝟏'); assert.equal(C.styled('hi', 'italic'), 'ℎ𝑖');
});

test('unstyle and keycaps', () => {
  assert.equal(C.unstyle(C.styled('Hello World 2027', 'bold')), 'Hello World 2027');
  assert.equal(C.unstyle(C.styled('hi there', 'italic')), 'hi there');
  assert.equal(C.unstyle(C.styled('Sans 9', 'boldsans')), 'Sans 9');
  assert.equal(C.keycaps('1. Tyres\n2) Oil\n10. Wipers\nnot 3. this'), '1️⃣ Tyres\n2️⃣ Oil\n🔟 Wipers\nnot 3. this');
});

test('hook score and generic tags', () => {
  const good = C.hook('3 checks you must do before a long drive? 🚗\nmore');
  assert.ok(good.score >= 85, String(good.score)); assert.equal(good.tips.length, 0);
  const weak = C.hook('Today I went to the garage and the mechanic told me a lot of things about my car #cars');
  assert.ok(weak.score < 40); assert.ok(weak.tips.some(t => /60 characters/.test(t))); assert.ok(weak.tips.some(t => /hashtags out/.test(t)));
  assert.deepEqual(C.genericTags(['#Oman', '#FYP', '#love', '#sohar']), ['#FYP', '#love']);
});

test('variants for every platform', () => {
  const body = '3 checks before a long drive 🚗\n\n1. Tyre pressure\n2. Coolant\n3. Wipers\n\nSave this! ' + 'More words to make this long. '.repeat(12);
  const v = C.variants({ body, tags: Array.from({ length: 35 }, (_, i) => 'tag' + i), extractTags: true, cta: 'Follow for more' });
  assert.deepEqual(Object.keys(v), Object.keys(C.PLATFORMS));
  assert.ok(v.instagram.check.ok, v.instagram.check.issues.join()); assert.equal(v.instagram.check.tags, 30);
  assert.ok(v.youtube.check.ok); assert.ok(C.count(v.youtube.caption) <= 100); assert.match(v.youtube.caption, /^3 checks before a long drive 🚗 #tag0 #tag1 #tag2$/);
  assert.ok(v.x.check.ok, v.x.check.issues.join()); assert.ok(v.x.caption.includes('…'));
  assert.equal(C.shorten('hello world again', 12), 'hello world…');
  assert.ok(C.TEMPLATES.tips.body.includes('👇'));
});
