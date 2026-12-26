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
