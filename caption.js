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
  return { PLATFORMS: PLATFORMS, BLANK: BLANK, graphemes: graphemes, count: count, hashtags: hashtags, mentions: mentions, uniqueTags: uniqueTags, parseTags: parseTags, clean: clean, build: build, check: check, fold: fold, styled: styled };
});
