(function () {
  'use strict';
  var C = window.Caption, $ = function (id) { return document.getElementById(id); }, KEY = 'caption-formatter-v1', SETS = 'caption-tag-sets', result = null;
  var fields = ['body', 'cta', 'tags', 'platform', 'extract', 'comment', 'dots', 'blank'];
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
    result = C.build({ body: $('body').value, cta: $('cta').value, tags: C.parseTags($('tags').value), extractTags: $('extract').checked, tagsInComment: $('comment').checked, dots: $('dots').checked, keepBlank: $('blank').checked });
    $('out').value = result.caption + (result.comment ? '\n\n— First comment —\n' + result.comment : '');
    var k = C.check(result.caption, result.comment, $('platform').value), p = $('checks');
    p.textContent = ''; var sp = document.createElement('span'); sp.className = k.ok ? 'good' : 'bad';
    sp.textContent = (k.ok ? '✓ ' : '✕ ') + k.chars + ' / ' + k.max + ' characters · ' + k.tags + ' hashtags · ' + k.mentions + ' mentions';
    p.appendChild(sp); k.issues.forEach(function (i) { var d = document.createElement('div'); d.className = 'bad'; d.textContent = i; p.appendChild(d); });
    var f = C.fold(result.caption, $('platform').value), pre = $('fold'); pre.textContent = '';
    f.split(/(#[\p{L}\p{M}\p{N}_]+|@[A-Za-z0-9._]+)/u).forEach(function (part, i) { if (i % 2) { var t = document.createElement('span'); t.className = 'tag'; t.textContent = part; pre.appendChild(t); } else pre.appendChild(document.createTextNode(part)); });
    $('copyComment').hidden = !result.comment;
  }
  function copy(text, btn, label) { navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = label; }, 1200); }); }
  $('copy').onclick = function () { copy(result.caption, $('copy'), 'Copy caption'); };
  $('copyComment').onclick = function () { copy(result.comment, $('copyComment'), 'Copy first comment'); };
  $('saveSet').onclick = function () { var n = $('setName').value.trim(), t = C.parseTags($('tags').value); if (!n || !t.length) return; var a = sets(); a[n] = t; localStorage.setItem(SETS, JSON.stringify(a)); $('setName').value = ''; drawSets(); };
  $('style').onchange = function () {
    var ta = $('body'), a = ta.selectionStart, b = ta.selectionEnd, kind = $('style').value; $('style').value = '';
    if (!kind || a === b) return; ta.value = ta.value.slice(0, a) + C.styled(ta.value.slice(a, b), kind) + ta.value.slice(b); render();
  };
  fields.forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  drawSets(); render();
})();
