/* Luna Bear Gear - "Compare prices" button + pop-up (WS-140).
   Self-contained: injects its own CSS. Shows the button only on product pages
   whose path is a key in LBG_COMPARE (items we also list on our Amazon/eBay stores).
   No outbound links, no was/now styling, real numbers only. */
(function () {
  'use strict';
  if (window.__lbgComparePrices) return;
  window.__lbgComparePrices = true;

  /* Config flags */
  var SHOW_AMAZON_FEEDBACK = true;   /* "4.6 from 2,549 ratings" line (approved by Luna, Dec 13) */
  var SHOW_AMAZON_COMMENTS = false;  /* verbatim buyer comments: keep off unless Luna asks */

  var AMZ_FB = {
    text: '4.6\u2605 from 2,549 ratings', asOf: 'Dec 13, 2026',
    comments: [
      { t: 'Item arrived as advertised', d: 'Dec 12, 2026' },
      { t: 'Great item, delivered as promised', d: 'Dec 11, 2026' },
      { t: 'On time.', d: 'Dec 11, 2026' }
    ]
  };

  var LBG_COMPARE = {
    '/shop/p/adult-heavyweight-long-sleeve-pocket-tee': {
      item: '4410 Heavyweight Long-Sleeve Pocket Tee',
      site: { price: '$14.99', note: 'All sizes', asOf: 'Dec 13, 2026' },
      channels: [
        { name: 'Amazon', price: 'From $19.99', note: 'Most sizes and colors $19.99\u2013$24.99; 2XL and 3XL mostly $24.99', asOf: 'Dec 10, 2026' },
        { name: 'eBay', price: 'From $16.99', note: 'S\u2013XL $16.99; 2XL\u20134XL $17.99', asOf: 'Dec 13, 2026' },
        { name: 'eBay', price: '$19.99\u2013$24.99', note: 'New with tags', asOf: 'Dec 13, 2026' }
      ],
      feedback: [
        { name: 'eBay seller feedback', text: '99.4% positive (10,162 ratings)', asOf: 'Dec 13, 2026' }
      ],
      amazonFeedback: true
    }
  };

  function pathKey() {
    var p = location.pathname.replace(/\/+$/, '').toLowerCase();
    return p;
  }

  var CSS = [
    '.lbg-cp-btn{display:inline-flex!important;width:auto!important;max-width:max-content;align-self:flex-start;flex:0 0 auto;align-items:center;gap:6px;margin:8px 0 4px;padding:6px 12px;font:inherit;font-size:13px;line-height:1.2;',
    'color:#2f3a34;background:#f4f2ee;border:1px solid #d6d1c8;border-radius:999px;cursor:pointer;transition:background .15s ease}',
    '.lbg-cp-btn:hover{background:#ebe7e0}',
    '.lbg-cp-btn:focus-visible{outline:2px solid #5b7a6a;outline-offset:2px}',
    '.lbg-cp-overlay{position:fixed;inset:0;z-index:2147483000;background:rgba(30,30,28,.45);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}',
    '.lbg-cp-overlay[hidden]{display:none}',
    '.lbg-cp-dialog{position:relative;background:#fff;color:#2b2b2b;width:100%;max-width:520px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;',
    'border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.18);padding:22px 22px 18px;box-sizing:border-box;font-size:14px;line-height:1.45;text-align:left}',
    '.lbg-cp-dialog:focus{outline:none}',
    '.lbg-cp-dialog h2{margin:0 34px 4px 0;font-size:19px;line-height:1.3;font-weight:600;color:#2b2b2b}',
    '.lbg-cp-sub{margin:0 0 14px;color:#555;font-size:14px}',
    '.lbg-cp-close{position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:#444;font-size:24px;line-height:1;cursor:pointer}',
    '.lbg-cp-close:hover{background:#f1efeb}',
    '.lbg-cp-close:focus-visible{outline:2px solid #5b7a6a;outline-offset:1px}',
    '.lbg-cp-table{width:100%;border-collapse:collapse;margin:0 0 14px}',
    '.lbg-cp-table th,.lbg-cp-table td{padding:10px 8px;border-bottom:1px solid #ece9e4;vertical-align:top;text-align:left;font-weight:400}',
    '.lbg-cp-table thead th{font-size:12px;color:#6b6b6b;text-transform:uppercase;letter-spacing:.04em;padding-top:0}',
    '.lbg-cp-table td.lbg-cp-price,.lbg-cp-table th.lbg-cp-price{text-align:right;white-space:nowrap;font-weight:600;font-size:15px}',
    '.lbg-cp-table thead th.lbg-cp-price{font-weight:400;font-size:12px}',
    '.lbg-cp-where{display:block;font-weight:600}',
    '.lbg-cp-note{display:block;color:#5f5f5f;font-size:12.5px;margin-top:2px}',
    '.lbg-cp-asof{display:block;color:#8a8a8a;font-size:11.5px;margin-top:2px}',
    '.lbg-cp-site td{background:#f7f6f3}',
    '.lbg-cp-fb{margin:0;padding:0;list-style:none;font-size:13px}',
    '.lbg-cp-fb li{padding:6px 0;border-top:1px solid #ece9e4}',
    '.lbg-cp-fb b{font-weight:600}',
    '.lbg-cp-ph{color:#8a8a8a;font-style:italic}',
    'body.lbg-cp-lock{overflow:hidden}',
    '@media (max-width:480px){.lbg-cp-overlay{padding:10px;align-items:flex-end}.lbg-cp-dialog{padding:20px 16px 16px;max-height:calc(100dvh - 20px)}',
    '.lbg-cp-table th,.lbg-cp-table td{padding:9px 5px}.lbg-cp-dialog h2{font-size:18px}}'
  ].join('');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var btn, overlay, dialog, lastFocus, data;

  function buildModal() {
    overlay = el('div', 'lbg-cp-overlay');
    overlay.hidden = true;
    dialog = el('div', 'lbg-cp-dialog');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'lbg-cp-title');
    dialog.tabIndex = -1;

    var close = el('button', 'lbg-cp-close', '\u00d7');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', closeModal);
    dialog.appendChild(close);

    var h = el('h2', null, 'Compare prices');
    h.id = 'lbg-cp-title';
    dialog.appendChild(h);
    var names = [];
    data.channels.forEach(function (c) { if (names.indexOf(c.name) < 0) names.push(c.name); });
    dialog.appendChild(el('p', 'lbg-cp-sub', data.sub || ('Our price here, and the same item on our ' + names.join(' and ') + ' store' + (names.length > 1 ? 's' : '') + '.')));

    var t = el('table', 'lbg-cp-table');
    var thead = el('thead'), trh = el('tr');
    var a = el('th', null, 'Where'); a.scope = 'col';
    var b = el('th', 'lbg-cp-price', 'Price'); b.scope = 'col';
    trh.appendChild(a); trh.appendChild(b); thead.appendChild(trh); t.appendChild(thead);
    var tb = el('tbody');

    function row(where, price, note, asOf, cls) {
      var tr = el('tr', cls);
      var th = el('th'); th.scope = 'row';
      th.appendChild(el('span', 'lbg-cp-where', where));
      if (note) th.appendChild(el('span', 'lbg-cp-note', note));
      if (asOf) th.appendChild(el('span', 'lbg-cp-asof', 'As of ' + asOf));
      var td = el('td', 'lbg-cp-price', price);
      tr.appendChild(th); tr.appendChild(td); tb.appendChild(tr);
    }
    row('This site', data.site.price, data.site.note, data.site.asOf, 'lbg-cp-site');
    data.channels.forEach(function (c) {
      row(c.label || ('Our ' + c.name + ' store'), c.price, c.note, c.asOf);
    });
    t.appendChild(tb);
    dialog.appendChild(t);

    var ul = el('ul', 'lbg-cp-fb');
    var fbs = data.feedback.slice();
    if (SHOW_AMAZON_FEEDBACK && data.amazonFeedback) fbs.push({ name: 'Amazon seller feedback', text: AMZ_FB.text, asOf: AMZ_FB.asOf });
    fbs.forEach(function (f) {
      var li = el('li');
      li.appendChild(el('b', null, f.name + ': '));
      li.appendChild(el('span', null, f.text));
      if (f.asOf) li.appendChild(el('span', 'lbg-cp-asof', 'As of ' + f.asOf));
      ul.appendChild(li);
    });
    if (SHOW_AMAZON_FEEDBACK && SHOW_AMAZON_COMMENTS && data.amazonFeedback) {
      AMZ_FB.comments.forEach(function (c) {
        var li = el('li');
        li.appendChild(el('span', 'lbg-cp-ph', '\u201c' + c.t + '\u201d'));
        li.appendChild(el('span', 'lbg-cp-asof', '5\u2605 on Amazon, ' + c.d));
        ul.appendChild(li);
      });
    }
    dialog.appendChild(ul);

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) { e.preventDefault(); closeModal(); } });
    document.addEventListener('keydown', function (e) {
      if (overlay.hidden) return;
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab') {
        var f = dialog.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
        if (!f.length) { e.preventDefault(); return; }
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  function openModal() {
    if (!overlay) buildModal();
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('lbg-cp-lock');
    btn.setAttribute('aria-expanded', 'true');
    dialog.focus();
  }
  function closeModal() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('lbg-cp-lock');
    btn.setAttribute('aria-expanded', 'false');
    (lastFocus && lastFocus.focus ? lastFocus : btn).focus();
  }

  function mount() {
    data = LBG_COMPARE[pathKey()];
    if (!data || document.querySelector('.lbg-cp-btn')) return;
    var price = document.getElementById('main-product-price') || document.querySelector('.product-details .product-price, .product-price');
    if (!price) return;
    var st = document.createElement('style');
    st.id = 'lbg-cp-css';
    st.textContent = CSS;
    document.head.appendChild(st);

    btn = el('button', 'lbg-cp-btn');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'Compare prices';
    btn.addEventListener('click', openModal);

    var anchor = price;
    var next = price.nextElementSibling;
    if (next && next.classList.contains('product-payment-method-messaging')) anchor = next;
    anchor.parentNode.insertBefore(btn, anchor.nextSibling);
  }

  /* VIP Pass pill: it is fixed at the bottom-left and sat on top of the Buy now / Add to Cart buttons
     on phones and tablets. While it would overlap one of them it slides out of view; it comes back on scroll. */
  var AWAY = 90;
  function vipCheck() {
    var pill = document.getElementById('lp-vip-pill');
    if (!pill) return;
    if (!document.getElementById('lbg-cp-vipcss')) {
      var st = document.createElement('style');
      st.id = 'lbg-cp-vipcss';
      st.textContent = '#lp-vip-pill{transition:translate .2s ease,opacity .2s ease}#lp-vip-pill.lbg-cp-away{translate:0 ' + AWAY + 'px!important;opacity:0!important;pointer-events:none!important}';
      document.head.appendChild(st);
    }
    var r = pill.getBoundingClientRect(), away = pill.classList.contains('lbg-cp-away');
    var top = r.top - (away ? AWAY : 0) - 8, bottom = r.bottom - (away ? AWAY : 0) + 8, left = r.left - 8, right = r.right + 8;
    var hit = false, bs = document.querySelectorAll('.lbg-buynow, .sqs-add-to-cart-button');
    for (var i = 0; i < bs.length && !hit; i++) {
      var b = bs[i].getBoundingClientRect();
      if (b.width > 0 && b.height > 0 && b.left < right && b.right > left && b.top < bottom && b.bottom > top) hit = true;
    }
    pill.classList.toggle('lbg-cp-away', hit);
  }
  var vipTick = 0;
  function vipSoon() { if (!vipTick) vipTick = requestAnimationFrame(function () { vipTick = 0; vipCheck(); }); }
  function vipInit() {
    window.addEventListener('scroll', vipSoon, { passive: true });
    window.addEventListener('resize', vipSoon);
    setInterval(vipCheck, 1500);
    vipCheck();
  }

  function start() {
    mount(); vipInit();
    var tries = 0, t = setInterval(function () { if (document.querySelector('.lbg-cp-btn') || ++tries > 12) clearInterval(t); else mount(); }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
