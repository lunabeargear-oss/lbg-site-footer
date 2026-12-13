/* Luna Bear Gear - catalog tweaks (WS-139). Loaded site-wide; every feature checks its own page and never throws.
   1) /lunas-1st-quality-catalog: swap the 4410 and 9018 cards for our own listings.
   2) Light "Also available as a warehouse irregular" row on first-quality catalog product pages and in /cart.
   3) Any link to /ss-catalog/p/<slug> is pointed at /lunas-1st-quality-catalog/p/<slug>. */
(function () {
  try {
    /* Old catalog 4410 product page -> our own 4410 page (exact path only; keeps the query string). */
    var pth = location.pathname.replace(/\/+$/, "");
    if (pth === "/lunas-1st-quality-catalog/p/comfort-colors-4410-unisex-garment-dyed-heavyweight-long-sle") {
      location.replace("/shop/p/adult-heavyweight-long-sleeve-pocket-tee" + location.search + location.hash);
      return;
    }
    /* Old catalog 9018 product page -> our own 9018 single-tee page (exact path only; keeps the query string). */
    if (pth === "/lunas-1st-quality-catalog/p/comfort-colors-9018-youth-garment-dyed-heavyweight-t-shirt") {
      location.replace("/shop/p/comfort-colors-9018-youth-garment-dyed-tee-1st-quality" + location.search + location.hash);
      return;
    }
    if (window.__lbgCatUpsell) return;
    window.__lbgCatUpsell = 1;
    var CAT = "/lunas-1st-quality-catalog";
    var OLD_ID = "6b08fe5269b98c13651ef1da";
    var OLD_SLUG = "comfort-colors-4410-unisex-garment-dyed-heavyweight-long-sle";
    var OURS = "adult-heavyweight-long-sleeve-pocket-tee";
    var MAP = {
      "1717": [
        "random-comfort-color-tee",
        "comfort-colors-1717-color-irregulars-overruns-72-piece-case-pack",
        "comfort-colors-1717-color-irregulars-overruns-72-piece-case-pack-zj53x",
        "comfort-colors-1717-color-irregulars-overruns-72-piece-case-pack-zj53x-9n7tw"
      ],
      "6014": ["comfort-colors-long-sleeve-tees-60-piece-retail-ready-repack-case-custom-scale-nf6b6"],
      "1566": [
        "comfort-color-c1566-slightly-imperfect-sweatshirt-prepared-for-dye",
        "comfort-colors-irregular-crewneck-sweatshirts-wholesale-10ea"
      ]
    };
    var TTL = 5 * 60 * 1000;
    var mem = {};

    function safe(fn) { return function () { try { return fn.apply(this, arguments); } catch (e) { return undefined; } }; }

    /* ---- cached JSON lookups (sessionStorage, about 5 minutes) ---- */
    function getItem(slug) {
      var key = "lbgcu:" + slug;
      if (mem[key]) return mem[key];
      try {
        var raw = sessionStorage.getItem(key);
        if (raw) {
          var o = JSON.parse(raw);
          if (o && Date.now() - o.t < TTL) { mem[key] = Promise.resolve(o.d); return mem[key]; }
        }
      } catch (e) {}
      mem[key] = fetch("/shop/p/" + slug + "?format=json", { credentials: "same-origin" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          var it = j && j.item; if (!it || !it.structuredContent) return null;
          var vs = it.structuredContent.variants || [], prices = [];
          vs.forEach(function (v) {
            var m = (v.onSale && v.salePriceMoney) ? v.salePriceMoney : v.priceMoney;
            var n = m ? parseFloat(m.value) : NaN; if (!isNaN(n)) prices.push(n);
          });
          if (!prices.length) return null;
          var d = {
            id: it.id, title: it.title, url: "/shop/p/" + slug, img: it.assetUrl || "",
            w: parseInt(String(it.originalSize || "").split("x")[0], 10) || 0, h: parseInt(String(it.originalSize || "").split("x")[1], 10) || 0,
            min: Math.min.apply(null, prices), max: Math.max.apply(null, prices)
          };
          try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
          return d;
        })
        .catch(function () { return null; });
      return mem[key];
    }
    function money(d) { return (d.min < d.max ? "from " : "") + "$" + d.min.toFixed(2); }
    function img(d, w) { return d.img ? d.img + (d.img.indexOf("?") < 0 ? "?format=" + w + "w" : "") : ""; }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

    /* ---- 3) old /ss-catalog/p/ links ---- */
    var SS = /^((?:https?:\/\/(?:www\.)?lunabeargear\.com)?)\/ss-catalog\/p\/([^?#]+)([?#].*)?$/i;
    function fixLinks() {
      var as = document.querySelectorAll('a[href*="/ss-catalog/p/"]');
      for (var i = 0; i < as.length; i++) {
        var h = as[i].getAttribute("href"), m = h && h.match(SS);
        if (m) as[i].setAttribute("href", m[1] + CAT + "/p/" + m[2] + (m[3] || ""));
      }
    }

    /* ---- 1) catalog grid: 4410 swap ---- */
    function swapCard(K, OLD_ID, OLD_SLUG, OURS) {
      if (location.pathname.replace(/\/+$/, "") !== CAT) return;
      if (document.querySelector('[data-lbg-cu="' + K + '"]') || window['__lbgCu' + K]) return;
      var old = document.querySelector('.product-list-item[data-product-id="' + OLD_ID + '"]');
      if (!old) {
        var a = document.querySelector('.product-list-item-link[href*="' + OLD_SLUG + '"]');
        old = a && a.closest(".product-list-item");
      }
      if (!old || !old.parentNode) return;
      window['__lbgCu' + K] = 1;
      getItem(OURS).then(safe(function (d) {
        if (!d || document.querySelector('[data-lbg-cu="' + K + '"]') || !old.parentNode) { window['__lbgCu' + K] = 0; return; }
        var c = old; /* v2: edit the 4410 card in place (no clone/insert) so the image loader leaves the last grid image alone */
        c.setAttribute("data-lbg-cu", K);
        c.setAttribute("data-lbg-cu-old", OLD_ID);
        c.setAttribute("data-product-id", d.id);
        c.removeAttribute("style"); c.removeAttribute("aria-hidden");
        c.classList.remove("lbg-cu-hide");
        var links = c.querySelectorAll("a[href]");
        for (var i = 0; i < links.length; i++) links[i].setAttribute("href", d.url);
        var main = c.querySelector(".product-list-item-link");
        if (main) main.setAttribute("aria-label", d.title);
        var t = c.querySelector(".product-list-item-title"); if (t) t.textContent = d.title;
        var p = c.querySelector(".product-list-item-price"); if (p) p.textContent = money(d);
        var im = c.querySelector("img");
        if (im && d.img) {
          var set = [100, 300, 500, 750, 1000, 1500].map(function (w) { return img(d, w) + " " + w + "w"; }).join(", ");
          im.setAttribute("src", img(d, 750)); im.setAttribute("data-src", d.img); im.setAttribute("data-image", d.img);
          im.setAttribute("srcset", set); im.setAttribute("alt", d.title); im.setAttribute("data-image-id", d.id);
          if (d.w && d.h) {
            im.setAttribute("data-image-dimensions", d.w + "x" + d.h);
            im.setAttribute("width", d.w); im.setAttribute("height", d.h);
          }
          im.removeAttribute("data-lbg-img");
        }
                window['__lbgCu' + K] = 0;
      }));
    }
    function swap4410() { swapCard("4410", OLD_ID, OLD_SLUG, OURS); }
    function swap9018() { swapCard("9018", "6b050d4db3848c5fd8741bc4", "comfort-colors-9018-youth-garment-dyed-heavyweight-t-shirt", "comfort-colors-9018-youth-garment-dyed-tee-1st-quality"); }

    /* ---- 2) warehouse irregular row ---- */
    function styleOf(text) {
      var m = /(?:^|[^0-9a-z])(1717|6014|1566)(?:[^0-9]|$)/i.exec(text || "");
      return m ? m[1] : "";
    }
    function css() {
      if (document.getElementById("lbg-cu-style")) return;
      var s = el("style"); s.id = "lbg-cu-style";
      s.textContent =
        ".lbg-cu-hide{display:none!important}" +
        ".lbg-cu{margin:14px 0;padding:10px 12px;border:1px solid rgba(0,0,0,.1);border-radius:10px;background:rgba(255,255,255,.7);font-size:14px;line-height:1.3;clear:both;box-sizing:border-box;max-width:100%}" +
        ".lbg-cu *{box-sizing:border-box}" +
        ".lbg-cu .lbg-cu-h{margin:0 0 8px!important;font-size:12px!important;line-height:1.3!important;font-weight:700!important;letter-spacing:.02em!important;opacity:.75}" +
        ".lbg-cu-l{display:flex;flex-wrap:wrap;gap:8px}" +
        ".lbg-cu-i{flex:1 1 220px;min-width:0;display:flex;align-items:center;gap:10px;padding:6px;border:1px solid rgba(0,0,0,.08);border-radius:8px;background:#fff;color:inherit!important;text-decoration:none!important}" +
        ".lbg-cu-i:hover{border-color:rgba(0,0,0,.25)}" +
        ".lbg-cu-i img{width:48px;height:48px;object-fit:cover;border-radius:6px;flex:0 0 48px;background:#f1efe8}" +
        ".lbg-cu-t{min-width:0;display:flex;flex-direction:column;gap:2px}" +
        ".lbg-cu .lbg-cu-n{font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px!important}" +
        ".lbg-cu .lbg-cu-p{font-size:13px!important;opacity:.85}" +
        ".lbg-cu-p b{font-weight:700;margin-left:6px;text-decoration:underline}" +
        "@media(max-width:600px){.lbg-cu{padding:8px}.lbg-cu-i{flex-basis:100%}}";
      document.head.appendChild(s);
    }
    function build(items, key) {
      var box = el("section", "lbg-cu");
      box.id = "lbg-cu-box"; box.setAttribute("data-key", key);
      box.setAttribute("aria-label", "Also available as a warehouse irregular");
      box.appendChild(el("div", "lbg-cu-h", "Also available as a warehouse irregular"));
      var list = el("div", "lbg-cu-l");
      items.forEach(function (d) {
        var a = el("a", "lbg-cu-i"); a.href = d.url;
        if (d.img) { var im = el("img"); im.src = img(d, 100); im.alt = ""; im.loading = "lazy"; im.width = 48; im.height = 48; a.appendChild(im); }
        var t = el("span", "lbg-cu-t");
        t.appendChild(el("span", "lbg-cu-n", d.title));
        var p = el("span", "lbg-cu-p", money(d)); p.appendChild(el("b", "", "View"));
        t.appendChild(p); a.appendChild(t); list.appendChild(a);
      });
      box.appendChild(list);
      return box;
    }
    var busy = "";
    function show(styles, place) {
      var key = styles.join(","), cur = document.getElementById("lbg-cu-box");
      if (!styles.length) { if (cur) cur.remove(); return; }
      if (cur && cur.getAttribute("data-key") === key) { if (!cur.parentNode) return; place(cur, true); return; }
      if (busy === key) return;
      busy = key;
      var slugs = []; styles.forEach(function (s) { slugs = slugs.concat(MAP[s]); });
      Promise.all(slugs.map(getItem)).then(safe(function (r) {
        busy = "";
        var items = r.filter(function (d) { return d && d.url.indexOf(CAT) !== 0; }).slice(0, 4);
        var old = document.getElementById("lbg-cu-box"); if (old) old.remove();
        if (!items.length) return;
        css();
        place(build(items, key), false);
      }));
    }
    function productPage() {
      var m = /^\/lunas-1st-quality-catalog\/p\/([^\/?#]+)/.exec(location.pathname);
      if (!m) return;
      var h1 = document.querySelector("h1");
      var st = styleOf(m[1]) || styleOf(h1 && h1.textContent);
      if (!st) return;
      var anchor = document.querySelector(".sqs-add-to-cart-button-wrapper");
      if (!anchor) return;
      var row = anchor.closest(".product-add-to-cart-layout-wrapper") || anchor;
      var g = document.getElementById("lbg-grade"); /* the grade box lands inside the qty/Add to Cart flex row; lift it below the row */
      if (g && g.previousElementSibling !== row && row !== anchor) row.insertAdjacentElement("afterend", g);
      show([st], function (box, exists) {
        var ref = g && g.previousElementSibling === row ? g : row;
        if (box.previousElementSibling !== ref) ref.insertAdjacentElement("afterend", box);
      });
    }
    function cartPage() {
      if (!/^\/cart\/?$/.test(location.pathname)) return;
      var root = document.querySelector(".lbgc") || document.getElementById("sqs-cart-container") || document.body;
      var as = root.querySelectorAll('a[href*="' + CAT + '/p/"]'), styles = [];
      for (var i = 0; i < as.length; i++) {
        if (as[i].closest("#lbg-xsell,#lbg-cu-box,#lbg-buyagain,#lbg-ba-panel,header,nav")) continue;
        var m = /\/p\/([^\/?#]+)/.exec(as[i].getAttribute("href") || "");
        var st = styleOf(m && m[1]) || styleOf(as[i].textContent);
        if (st && styles.indexOf(st) < 0) styles.push(st);
      }
      show(styles, function (box, exists) {
        var x = document.getElementById("lbg-xsell"), act = root.querySelector(".lbgc-actions");
        if (x) { if (box.nextElementSibling !== x) x.parentNode.insertBefore(box, x); }
        else if (act) { if (act.nextElementSibling !== box) act.insertAdjacentElement("afterend", box); }
        else if (!box.parentNode) root.appendChild(box);
      });
    }


    /* v2 safety net: if a visible grid image was left with sizes="0" (never loaded), give it the sizes of a sibling and load it. */
    function fixSizes() {
      if (location.pathname.replace(/\/+$/, "") !== CAT) return;
      var imgs = document.querySelectorAll('.product-list-item img[sizes="0"]'), good = "";
      if (!imgs.length) return;
      var all = document.querySelectorAll(".product-list-item img[sizes]");
      for (var j = 0; j < all.length; j++) { var z = all[j].getAttribute("sizes"); if (z && z !== "0") { good = z; break; } }
      if (!good) return;
      for (var i = 0; i < imgs.length; i++) {
        var im = imgs[i], card = im.closest(".product-list-item");
        if (!card || card.offsetParent === null) continue;
        im.setAttribute("sizes", good);
        var ds = im.getAttribute("data-src") || im.getAttribute("data-image");
        if (ds && im.getAttribute("srcset")) {
          im.setAttribute("srcset", [100, 300, 500, 750, 1000, 1500].map(function (w) { return ds + (ds.indexOf("?") < 0 ? "?format=" : "&format=") + w + "w " + w + "w"; }).join(", "));
        }
        if (ds) im.setAttribute("src", ds + (ds.indexOf("?") < 0 ? "?format=750w" : ""));
      }
    }

    var timer = 0;
    function run() {
      timer = 0;
      safe(fixLinks)(); safe(swap4410)(); safe(swap9018)(); safe(fixSizes)(); safe(productPage)(); safe(cartPage)();
    }
    function sched() { if (!timer) timer = setTimeout(run, 250); }
    function start() {
      var s = document.createElement("style");
      s.textContent = "body .product-list-layout-container .product-list-item.lbg-cu-hide,.lbg-cu-hide.lbg-cu-hide{display:none!important}";
      if (!document.getElementById("lbg-cu-hide")) { s.id = "lbg-cu-hide"; (document.head || document.documentElement).appendChild(s); }
      run();
      try { new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
      window.addEventListener("load", sched);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  } catch (e) { /* never throw */ }
})();
