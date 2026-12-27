(function () {
  'use strict';
  var C = window.Caption, $ = function (id) { return document.getElementById(id); }, KEY = 'caption-formatter-v1', SETS = 'caption-tag-sets', result = null;
  var fields = ['body', 'cta', 'tags', 'platform', 'extract', 'comment', 'dots', 'blank'];
  var DR = 'caption-drafts';
  Object.keys(C.TEMPLATES).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = C.TEMPLATES[k].name; $('tpl').appendChild(o); });
  ['👇', '🔥', '✨', '✅', '✔️', '📍', '👉', '🚗', '📖', '🙏', '❤️', '😂', '🤔', '💯', '⏰', '🎉'].forEach(function (e) { var b = document.createElement('button'); b.type = 'button'; b.textContent = e; b.onclick = function () { insert(e); }; $('emoji').appendChild(b); });
  function insert(t) { var ta = $('body'), a = ta.selectionStart == null ? ta.value.length : ta.selectionStart, b = ta.selectionEnd == null ? a : ta.selectionEnd; ta.value = ta.value.slice(0, a) + t + ta.value.slice(b); try { ta.selectionStart = ta.selectionEnd = a + t.length; ta.focus(); } catch (e) {} render(); }
  function drafts() { try { return JSON.parse(localStorage.getItem(DR)) || {}; } catch (e) { return {}; } }
  function drawDrafts(sel) { var d = drafts(), s2 = $('drafts'); s2.length = 1; Object.keys(d).sort().forEach(function (n) { var o = document.createElement('option'); o.value = n; o.textContent = n; s2.appendChild(o); }); s2.value = sel && d[sel] ? sel : ''; $('delDraft').hidden = !s2.value; }
  Object.keys(C.PLATFORMS).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = C.PLATFORMS[k].name; $('platform').appendChild(o); });
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) fields.forEach(function (k) { if (s[k] == null) return; if ($(k).type === 'checkbox') $(k).checked = s[k]; else $(k).value = s[k]; }); } catch (e) {}
  function sets() { try { return JSON.parse(localStorage.getItem(SETS)) || {}; } catch (e) { return {}; } }
  function drawSets() {
    var box = $('sets'), all = sets(); box.textContent = '';
    Object.keys(all).forEach(function (n) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = n + ' (' + all[n].length + ')'; b.title = all[n].join(' ');
      b.onclick = function () { $('tags').value = C.uniqueTags(C.parseTags($('tags').value).concat(all[n])).join(', '); render(); };
      var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Delete set ' + n); x.onclick = function () { var a = sets(); delete a[n]; localStorage.setItem(SETS, JSON.stringify(a)); drawSets(); };
      box.appendChild(b); box.appendChild(x);
    });
  }
  function render() {
    var st = {}; fields.forEach(function (k) { st[k] = $(k).type === 'checkbox' ? $(k).checked : $(k).value; }); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    result = C.build(opts());
    $('out').value = result.caption + (result.comment ? '\n\n— First comment —\n' + result.comment : '');
    var k = C.check(result.caption, result.comment, $('platform').value), p = $('checks');
    p.textContent = ''; var sp = document.createElement('span'); sp.className = k.ok ? 'good' : 'bad';
    sp.textContent = (k.ok ? '✓ ' : '✕ ') + k.chars + ' / ' + k.max + ' characters · ' + k.tags + ' hashtags · ' + k.mentions + ' mentions';
    p.appendChild(sp); k.issues.forEach(function (i) { var d = document.createElement('div'); d.className = 'bad'; d.textContent = i; p.appendChild(d); });
    var f = C.fold(result.caption, $('platform').value), pre = $('fold'); pre.textContent = '';
    f.split(/(#[\p{L}\p{M}\p{N}_]+|@[A-Za-z0-9._]+)/u).forEach(function (part, i) { if (i % 2) { var t = document.createElement('span'); t.className = 'tag'; t.textContent = part; pre.appendChild(t); } else pre.appendChild(document.createTextNode(part)); });
    $('copyComment').hidden = !result.comment;
    var hk = C.hook(result.caption); $('hookFill').style.width = hk.score + '%'; $('hookFill').className = hk.score >= 70 ? 'good' : hk.score >= 40 ? 'mid' : 'bad';
    $('hookScore').textContent = 'Opening line: ' + hk.score + '/100'; var ul = $('hookTips'); ul.textContent = '';
    hk.tips.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    var gen = C.genericTags(result.tags); $('generic').hidden = !gen.length;
    $('generic').textContent = gen.length ? gen.join(' ') + (gen.length > 1 ? ' are' : ' is') + ' used by millions of posts, so it rarely helps people find you. Local and topic tags (#sohar, #cartips) work better.' : '';
    var v = C.variants(opts()), box = $('allp'); box.textContent = '';
    Object.keys(v).forEach(function (k) {
      var x = v[k], row = document.createElement('div'); row.className = 'pl ' + (x.check.ok ? 'ok' : 'no');
      var t = document.createElement('b'); t.textContent = C.PLATFORMS[k].name; var m = document.createElement('span'); m.textContent = (x.check.ok ? '✓ ' : '✕ ') + x.check.chars + '/' + x.check.max + (C.PLATFORMS[k].tags ? ' · ' + x.check.tags + '/' + C.PLATFORMS[k].tags + ' tags' : '');
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Copy'; b.onclick = function () { copy(x.caption, b, 'Copy'); };
      row.appendChild(t); row.appendChild(m); row.appendChild(b); box.appendChild(row);
    });
  }
  function opts() { return { body: $('body').value, cta: $('cta').value, tags: C.parseTags($('tags').value), extractTags: $('extract').checked, tagsInComment: $('comment').checked, dots: $('dots').checked, keepBlank: $('blank').checked }; }
  function copy(text, btn, label) { navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = label; }, 1200); }); }
  $('copy').onclick = function () { copy(result.caption, $('copy'), 'Copy caption'); };
  $('copyComment').onclick = function () { copy(result.comment, $('copyComment'), 'Copy first comment'); };
  $('saveSet').onclick = function () { var n = $('setName').value.trim(), t = C.parseTags($('tags').value); if (!n || !t.length) return; var a = sets(); a[n] = t; localStorage.setItem(SETS, JSON.stringify(a)); $('setName').value = ''; drawSets(); };
  $('style').onchange = function () {
    var ta = $('body'), a = ta.selectionStart, b = ta.selectionEnd, kind = $('style').value; $('style').value = '';
    if (!kind || a === b) return; ta.value = ta.value.slice(0, a) + C.styled(ta.value.slice(a, b), kind) + ta.value.slice(b); render();
  };
  $('tpl').onchange = function () { var t = C.TEMPLATES[$('tpl').value]; $('tpl').value = ''; if (!t) return; $('body').value = t.body; $('cta').value = t.cta; render(); $('body').focus(); };
  $('keycap').onclick = function () { $('body').value = C.keycaps($('body').value); render(); };
  $('plain').onclick = function () { var ta = $('body'), a = ta.selectionStart, b = ta.selectionEnd; if (a !== b && a != null) ta.value = ta.value.slice(0, a) + C.unstyle(ta.value.slice(a, b)) + ta.value.slice(b); else ta.value = C.unstyle(ta.value); render(); };
  $('saveDraft').onclick = function () {
    var first = C.unstyle($('body').value.split('\n')[0]).trim().slice(0, 40) || 'Draft', n = $('drafts').value || first, d = drafts();
    d[n] = { body: $('body').value, cta: $('cta').value, tags: $('tags').value, at: new Date().toISOString() }; try { localStorage.setItem(DR, JSON.stringify(d)); } catch (e) {}
    drawDrafts(n); $('saveDraft').textContent = 'Saved'; setTimeout(function () { $('saveDraft').textContent = 'Save as draft'; }, 1200);
  };
  $('drafts').onchange = function () { var d = drafts()[$('drafts').value]; $('delDraft').hidden = !d; if (!d) return; $('body').value = d.body; $('cta').value = d.cta; $('tags').value = d.tags; render(); };
  $('delDraft').onclick = function () { var d = drafts(); delete d[$('drafts').value]; try { localStorage.setItem(DR, JSON.stringify(d)); } catch (e) {} drawDrafts(); };
  fields.forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  drawSets(); drawDrafts(); render();
})();
