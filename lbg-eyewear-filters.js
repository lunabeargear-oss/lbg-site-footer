/* Luna Bear Gear: eyewear Frame size + Shape filters (WS-144).
   Adds two groups to the existing left filter sidebar (#lbg-flt) on /shop/eyewear and its subcategories.
   Reads the size number and shape line from each product title (e.g. "54 REC N" -> size 54, shape "Rec N").
   Touches no product data: it only shows or hides cards already on the page. Color, Price and In stock now keep working as before. */
(function () {
  'use strict';
  if (window.__lbgEflt) return; window.__lbgEflt = 1;
  var path = location.pathname.replace(/\/+$/, '').toLowerCase();
  if (!/^\/shop\/eyewear(\/|$)/.test(path)) return;

  var D = document;
  function q(s, r) { return (r || D).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* "<2-digit size> <SHAPE> [one letter or 1-2 digit code]" */
  var RE = /(?:^|[^0-9])(\d{2})\s+(REC|Rec|Oval|OVAL|Square|SQUARE|Round|ROUND|Aviator|AVIATOR|Cat[- ]?Eye)\b(?:\s+([A-Z]|\d{1,2})(?![A-Za-z0-9]))?/;
  var FAMILY = ['Rec', 'Oval', 'Square', 'Round', 'Aviator', 'Cat Eye'];
  function parse(title) {
    var m = RE.exec(String(title || '')); if (!m) return null;
    var size = +m[1]; if (size < 40 || size > 70) return null;
    var w = m[2].toLowerCase().replace(/[- ]/g, ' ');
    var fam = w === 'rec' ? 'Rec' : w === 'cat eye' || w === 'cateye' ? 'Cat Eye' : w.charAt(0).toUpperCase() + w.slice(1);
    return { size: String(size), shape: fam + (m[3] ? ' ' + m[3] : ''), fam: fam, code: m[3] || '' };
  }
  function shapeRank(s) {
    var p = s.split(' '), code = p.length > 1 ? p[p.length - 1] : '', fam = s.replace(/ [A-Z0-9]{1,2}$/, '');
    var f = FAMILY.indexOf(fam); if (f < 0) f = 50;
    var n = /^\d+$/.test(code) ? +code : (code ? 1000 + code.charCodeAt(0) : -1);
    return f * 10000 + n;
  }

  var byId = {}, S = { size: {}, shape: {} }, aside = null, mo = null, open = { size: true, shape: true };

  /* Titles come from the cards already on the page (the product list's own data attribute is removed once the page loads) */
  function info(el) {
    var id = el.getAttribute('data-product-id');
    if (!(id in byId)) {
      var t = q('.product-list-item-title', el);
      byId[id] = { id: id, p: parse(t ? t.textContent : '') };
    }
    return byId[id];
  }
  function init() { return cards().length > 0; }
  function has(o) { return Object.keys(o).length > 0; }
  function ok(x, skip) {
    var p = x && x.p;
    if (skip !== 'size' && has(S.size) && !(p && S.size[p.size])) return false;
    if (skip !== 'shape' && has(S.shape) && !(p && S.shape[p.shape])) return false;
    return true;
  }
  function cards() { return qa('.product-list-item[data-product-id]'); }

  function counts(key) {
    var m = {};
    cards().forEach(function (el) {
      var x = info(el); if (!x || !x.p) return;
      var v = key === 'size' ? x.p.size : x.p.shape; if (!(v in m)) m[v] = 0;
      if (!el.classList.contains('lbg-flt-hide') && ok(x, key)) m[v]++;
    });
    return m;
  }
  function group(key, title) {
    var m = counts(key), ks = Object.keys(m);
    if (ks.length < 2) return '';
    if (key === 'size') ks.sort(function (a, b) { return a - b; }); else ks.sort(function (a, b) { return shapeRank(a) - shapeRank(b); });
    return '<details data-ek="' + key + '"' + (open[key] ? ' open' : '') + '><summary>' + title + '</summary><div class="lbg-flt-opts">' + ks.map(function (k) {
      return '<label class="' + (m[k] ? '' : 'lbg-zero') + '"><input type="checkbox" data-ek="' + key + '" value="' + esc(k) + '"' + (S[key][k] ? ' checked' : '') + '>' + esc(k) + '<i>' + m[k] + '</i></label>';
    }).join('') + '</div></details>';
  }
  function render() {
    if (!aside) return;
    if (mo) mo.disconnect();
    qa('details[data-ek]', aside).forEach(function (d) { d.parentNode.removeChild(d); });
    var html = group('size', 'Frame size') + group('shape', 'Shape');
    if (html) {
      var anchor = q('details[data-k="color"]', aside) || q('details[data-k="price"]', aside) || q('.lbg-flt-done', aside);
      var tmp = D.createElement('div'); tmp.innerHTML = html;
      while (tmp.firstChild) { if (anchor) aside.insertBefore(tmp.firstChild, anchor); else aside.appendChild(tmp.firstChild); }
    }
    var n = 0, act = 0;
    cards().forEach(function (el) {
      var x = info(el);
      var hide = !!x && !ok(x, null);
      el.classList.toggle('lbg-eflt-hide', hide);
      if (!hide && !el.classList.contains('lbg-flt-hide')) n++;
    });
    var mine = Object.keys(S.size).length + Object.keys(S.shape).length;
    qa('input[type=checkbox]:checked', aside).forEach(function (i) { if (!i.hasAttribute('data-ek')) act++; });
    act += mine;
    var cnt = q('.lbg-flt-count');
    if (cnt) cnt.textContent = n + ' style' + (n === 1 ? '' : 's') + (act ? ' (filtered)' : '');
    var ob = q('#lbg-flt-open'); if (ob) ob.textContent = act ? 'Filter (' + act + ')' : 'Filter';
    var sd = q('.lbg-flt-done button', aside); if (sd) sd.textContent = 'Show ' + n + ' style' + (n === 1 ? '' : 's');
    if (mo) mo.observe(aside, { childList: true });
  }

  function mount() {
    var a = q('#lbg-flt'); if (!a || !init()) return false;
    aside = a;
    var st = D.createElement('style'); st.id = 'lbg-eflt-css';
    st.textContent = 'html body .product-list .product-list-layout-container .product-list-item.lbg-eflt-hide,.lbg-eflt-hide{display:none!important}';
    D.head.appendChild(st);
    aside.addEventListener('change', function (e) {
      var t = e.target; if (!t || !t.matches || !t.matches('input[type=checkbox][data-ek]')) return;
      var k = t.getAttribute('data-ek'); if (t.checked) S[k][t.value] = 1; else delete S[k][t.value];
      render();
    });
    aside.addEventListener('toggle', function (e) { var d = e.target; if (d && d.getAttribute && d.getAttribute('data-ek')) open[d.getAttribute('data-ek')] = d.open; }, true);
    aside.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.lbg-flt-clear')) { S = { size: {}, shape: {} }; } }, true);
    /* the site's own filter redraws the sidebar after every pick: put our groups back and re-apply */
    mo = new MutationObserver(function () { render(); });
    mo.observe(aside, { childList: true });
    var lc = q('.product-list-layout-container');
    if (lc) new MutationObserver(function () { clearTimeout(lcT); lcT = setTimeout(render, 120); }).observe(lc, { childList: true });
    render();
    return true;
  }

  var lcT = 0, tries = 0, iv = setInterval(function () {
    tries++;
    if (mount() || tries > 80) clearInterval(iv);
  }, 250);
})();
