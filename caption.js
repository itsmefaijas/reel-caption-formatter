/* Caption formatting and checks. Browser: window.Caption. Node: require('./caption.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Caption = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PLATFORMS = {
    instagram: { name: 'Instagram', max: 2200, tags: 30, fold: 125 },
    tiktok: { name: 'TikTok', max: 4000, tags: null, fold: 100 },
    youtube: { name: 'YouTube Shorts (title)', max: 100, tags: 15, fold: 70 },
    facebook: { name: 'Facebook', max: 63206, tags: null, fold: 480 },
    x: { name: 'X post', max: 280, tags: null, fold: 280 },
    linkedin: { name: 'LinkedIn', max: 3000, tags: null, fold: 210 }
  };
  var BLANK = '\u2800'; // braille blank keeps empty lines on apps that collapse them
  function graphemes(s) { s = String(s || ''); if (typeof Intl !== 'undefined' && Intl.Segmenter) return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), function (x) { return x.segment; }); return Array.from(s); }
  function count(s) { return graphemes(s).length; }
  var TAG = /#[\p{L}\p{M}\p{N}_]+/gu, MENTION = /(^|[^\w@])@([A-Za-z0-9._]{1,30})/g;
  function hashtags(s) { return String(s || '').match(TAG) || []; }
  function mentions(s) { var out = [], m; MENTION.lastIndex = 0; while ((m = MENTION.exec(String(s || '')))) out.push('@' + m[2]); return out; }
  /** unique, case-insensitive, keeps first spelling */
  function uniqueTags(list) { var seen = {}, out = []; list.forEach(function (t) { var tag = '#' + String(t).replace(/^#+/, '').replace(/[^\p{L}\p{M}\p{N}_]/gu, ''); var k = tag.toLowerCase(); if (tag.length > 1 && !seen[k]) { seen[k] = 1; out.push(tag); } }); return out; }
  /** parse a typed list: "car care, #oman  dubai" → ['#carcare', '#oman', '#dubai'] by comma/newline; spaces inside a comma item are removed */
  function parseTags(text) { return uniqueTags(String(text || '').split(/[,\n]+|\s(?=#)/).map(function (x) { return x.replace(/\s+/g, ''); }).filter(Boolean)); }
  /** clean caption: trim line ends, collapse 3+ blank lines to one, collapse spaces; keepBlank puts BLANK on empty lines */
  function clean(s, o) {
    o = o || {};
    var lines = String(s || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').split('\n').map(function (l) { return l.trim(); });
    var out = [], blank = 0;
    lines.forEach(function (l) { if (!l || l === BLANK) { blank++; if (blank === 1 && out.length) out.push(''); } else { blank = 0; out.push(l); } });
    while (out.length && out[out.length - 1] === '') out.pop();
    return out.map(function (l) { return l === '' && o.keepBlank ? BLANK : l; }).join('\n');
  }
  /** build final caption: body + optional CTA + tags (in caption or separate first comment) */
  function build(o) {
    var tags = uniqueTags((o.tags || []).concat(o.extractTags ? hashtags(o.body) : []));
    var body = o.extractTags ? String(o.body || '').replace(TAG, '').replace(/[ \t]+$/gm, '') : o.body;
    var parts = [clean(body, { keepBlank: false })];
    if (o.cta) parts.push(clean(o.cta));
    var tagLine = tags.join(' ');
    var caption = parts.filter(Boolean).join('\n\n');
    if (tagLine && !o.tagsInComment) caption += (o.dots ? '\n.\n.\n.\n' : '\n\n') + tagLine;
    if (o.keepBlank) caption = caption.split('\n').map(function (l) { return l === '' ? BLANK : l; }).join('\n');
    return { caption: caption, comment: o.tagsInComment ? tagLine : '', tags: tags };
  }
  /** check against a platform's limits */
  function check(caption, comment, platform) {
    var p = PLATFORMS[platform] || PLATFORMS.instagram, n = count(caption), tags = hashtags(caption).length + hashtags(comment).length, issues = [];
    if (n > p.max) issues.push('Too long for ' + p.name + ': ' + n + ' of ' + p.max + ' characters.');
    if (p.tags && tags > p.tags) issues.push(p.name + ' allows ' + p.tags + ' hashtags; you have ' + tags + '.');
    var first = graphemes(caption.split('\n')[0]).length;
    return { chars: n, max: p.max, tags: tags, mentions: mentions(caption).length, firstLine: first, issues: issues, ok: !issues.length };
  }
  /** what shows before "more" */
  function fold(caption, platform) { var p = PLATFORMS[platform] || PLATFORMS.instagram, g = graphemes(caption.split('\n').slice(0, 2).join('\n')); return g.length > p.fold || caption.split('\n').length > 2 ? g.slice(0, p.fold).join('').replace(/\s+$/, '') + '… more' : caption; }
  // Unicode bold/italic for Latin letters and digits (use sparingly: screen readers may read them oddly)
  function styled(s, kind) {
    var base = { bold: [0x1D400, 0x1D41A, 0x1D7CE], italic: [0x1D434, 0x1D44E, null], boldsans: [0x1D5D4, 0x1D5EE, 0x1D7EC] }[kind];
    if (!base) return s;
    return Array.from(String(s || '')).map(function (ch) {
      var c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90) return String.fromCodePoint(base[0] + c - 65);
      if (c >= 97 && c <= 122) { if (kind === 'italic' && ch === 'h') return '\u210E'; return String.fromCodePoint(base[1] + c - 97); }
      if (c >= 48 && c <= 57 && base[2]) return String.fromCodePoint(base[2] + c - 48);
      return ch;
    }).join('');
  }
  /** Turn the fancy bold/italic letters back into plain text (better for screen readers and search). */
  function unstyle(s) {
    return Array.from(String(s || '')).map(function (ch) {
      if (ch === '\u210E') return 'h';
      var c = ch.codePointAt(0);
      if (c >= 0x1D400 && c <= 0x1D6A3) { var k = (c - 0x1D400) % 52; return String.fromCharCode(k < 26 ? 65 + k : 97 + k - 26); }
      if (c >= 0x1D7CE && c <= 0x1D7FF) return String.fromCharCode(48 + (c - 0x1D7CE) % 10);
      return ch;
    }).join('');
  }
  var KEYCAP = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
  /** "1. Step" at the start of a line becomes "1️⃣ Step" (up to 10). */
  function keycaps(s) { return String(s || '').replace(/^(\s*)(10|[0-9])[.)]\s+/gm, function (m, sp, n) { return sp + KEYCAP[+n] + ' '; }); }
  var GENERIC = ['#love', '#instagood', '#photooftheday', '#fashion', '#beautiful', '#happy', '#cute', '#tbt', '#like4like', '#followme', '#picoftheday', '#follow', '#me', '#selfie', '#summer', '#art', '#instadaily', '#friends', '#repost', '#nature', '#fyp', '#foryou', '#foryoupage', '#viral', '#explore', '#explorepage', '#trending', '#reels', '#reelsinstagram', '#instareels', '#f4f', '#l4l'];
  /** Tags so common that they rarely help a small account be found. */
  function genericTags(tags) { return (tags || []).filter(function (t) { return GENERIC.indexOf(String(t).toLowerCase()) >= 0; }); }
  /** Quick check of the opening line, the part people see before they scroll past. */
  function hook(caption) {
    var first = String(caption || '').split('\n')[0].trim(), n = count(first), tips = [], score = 0;
    if (!first) return { line: '', chars: 0, score: 0, tips: ['Start with a short first line that makes people stop.'] };
    if (n <= 60) score += 30; else tips.push('Shorten the first line to about 60 characters so it is fully visible (now ' + n + ').');
    if (/\d/.test(first)) score += 15; else tips.push('A number ("3 checks", "in 10 seconds") makes the promise clear.');
    if (/\?\s*$|^(why|how|what|when|who|did|do|does|can|is|are|ever)\b/i.test(first) || /[?؟]/.test(first)) score += 15; else tips.push('A question pulls people in.');
    if (/\b(you|your|yours)\b/i.test(first) || /നിങ്ങ|നീ|أنت|انت/.test(first)) score += 15; else tips.push('Speak to the viewer: "you" or "your".');
    if (/\p{Extended_Pictographic}/u.test(first)) score += 10;
    if (!/#/.test(first)) score += 15; else tips.push('Keep hashtags out of the first line.');
    return { line: first, chars: n, score: Math.min(100, score), tips: tips };
  }
  /** Shorten to `max` characters at a word end, with an ellipsis. */
  function shorten(s, max) { var g = graphemes(s); if (g.length <= max) return s; var cut = g.slice(0, max - 1).join(''), sp = cut.lastIndexOf(' '); return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,.;:!-]+$/, '') + '…'; }
  /** The same post shaped for every platform: full caption where it fits, a short title for YouTube, a trimmed post for X. */
  function variants(o) {
    var out = {};
    Object.keys(PLATFORMS).forEach(function (k) {
      var p = PLATFORMS[k], r = build(o), cap = r.caption, com = r.comment;
      if (k === 'youtube') { var t = r.tags.slice(0, 3).join(' '); var first = clean(String(o.extractTags ? String(o.body || '').replace(TAG, '') : o.body || '')).split('\n')[0]; cap = shorten(first, p.max - (t ? t.length + 1 : 0)) + (t ? ' ' + t : ''); com = ''; }
      else if (k === 'x') { var t2 = r.tags.slice(0, 2).join(' '), body = clean(String(o.extractTags ? String(o.body || '').replace(TAG, '') : o.body || '')).replace(/\n{2,}/g, '\n'); cap = shorten(body, p.max - (t2 ? t2.length + 2 : 0)) + (t2 ? '\n\n' + t2 : ''); com = ''; }
      else if (p.tags && r.tags.length > p.tags && !o.tagsInComment) { cap = build(Object.assign({}, o, { tags: r.tags.slice(0, p.tags), extractTags: false, body: o.extractTags ? String(o.body || '').replace(TAG, '') : o.body })).caption; }
      out[k] = { caption: cap, comment: com, check: check(cap, com, k) };
    });
    return out;
  }
  var TEMPLATES = {
    tips: { name: 'Tips list', body: '3 [things] you should know before [doing X] 👇\n\n1. [First tip]\n2. [Second tip]\n3. [Third tip]\n\nSave this so you have it later!', cta: 'Follow for more [topic] tips' },
    story: { name: 'Story', body: 'This is the story of [who] and [what happened] 📖\n\n[Two or three short lines of the story]\n\nWhat would you have done? Tell me in the comments.', cta: 'Follow for a new story every day' },
    product: { name: 'Product or offer', body: '[Product] is here ✨\n\n✔️ [Benefit one]\n✔️ [Benefit two]\n✔️ [Price or offer]\n\nDM us "[WORD]" to order.', cta: '📍 [Place] · [Opening hours]' },
    question: { name: 'Question to viewers', body: 'Do you [habit or opinion]? 🤔\n\n[Your take in one or two lines]\n\nComment YES or NO 👇', cta: '' }
  };
  return { unstyle: unstyle, keycaps: keycaps, genericTags: genericTags, hook: hook, shorten: shorten, variants: variants, TEMPLATES: TEMPLATES, PLATFORMS: PLATFORMS, BLANK: BLANK, graphemes: graphemes, count: count, hashtags: hashtags, mentions: mentions, uniqueTags: uniqueTags, parseTags: parseTags, clean: clean, build: build, check: check, fold: fold, styled: styled };
});
