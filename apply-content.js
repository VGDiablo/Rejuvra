/* =========================================================
   REJUVRA — applies editable overrides saved by admin.html
   Supports two product types:
     - Mattresses: { name, base: { now, was } }  → overrides configurator base
     - Pillows/Protector: { name, variants: { "<option-label>": { now, was } } }  → overrides size-opt data-now/was
   Runs synchronously at the end of body, before DOMContentLoaded handlers in
   script.js / configurator.js — so they pick up the updated values.
========================================================= */
(function () {
  var KEY = 'rejuvra_content_v1';
  var data;
  try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
  if (!data) return;

  function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  var products = data.products || {};

  // 1) Offer banner
  if (data.offer) {
    document.querySelectorAll('.topbar').forEach(function (el) { el.innerHTML = data.offer; });
  }

  // 2) Current product page overrides
  var pid = document.body.getAttribute('data-product');
  if (pid && products[pid]) {
    var p = products[pid];
    if (p.name) { document.querySelectorAll('.pdp h1').forEach(function (h) { h.textContent = p.name; }); }

    // Mattress: update inline #product-config and visible price
    var cfgEl = document.getElementById('product-config');
    if (cfgEl && p.base) {
      try {
        var cfg = JSON.parse(cfgEl.textContent);
        cfg.base = { now: +p.base.now || cfg.base.now, was: +p.base.was || cfg.base.was };
        cfgEl.textContent = JSON.stringify(cfg);
        var pn = document.querySelector('[data-price-now]'); if (pn) pn.textContent = inr(cfg.base.now);
        var pw = document.querySelector('[data-price-was]'); if (pw) pw.textContent = inr(cfg.base.was);
        var po = document.querySelector('[data-price-off]'); if (po && cfg.base.was) po.textContent = Math.round((1 - cfg.base.now / cfg.base.was) * 100) + '% OFF';
      } catch (e) {}
    }

    // Pillow / Protector: update .size-opt attributes by matching option label
    if (p.variants) {
      document.querySelectorAll('.size-opt').forEach(function (opt) {
        var label = (opt.childNodes[0].textContent || '').trim();
        var v = p.variants[label];
        if (v) {
          if (v.now) opt.dataset.now = v.now;
          if (v.was) opt.dataset.was = v.was;
        }
      });
    }
  }

  // 3) Homepage / listing cards
  document.querySelectorAll('.card[data-product]').forEach(function (card) {
    var id = card.getAttribute('data-product');
    var pr = products[id];
    if (!pr) return;
    if (pr.name) { var h = card.querySelector('h3'); if (h) h.textContent = pr.name; }
    var startNow = 0, startWas = 0;
    if (pr.base) { startNow = +pr.base.now; startWas = +pr.base.was; }
    else if (pr.variants) {
      var nows = [], wass = [];
      Object.keys(pr.variants).forEach(function (k) { if (pr.variants[k].now) nows.push(+pr.variants[k].now); if (pr.variants[k].was) wass.push(+pr.variants[k].was); });
      if (nows.length) startNow = Math.min.apply(null, nows);
      if (wass.length) startWas = Math.min.apply(null, wass);
    }
    if (startNow) {
      var el = card.querySelector('.price-now'); if (el) el.textContent = inr(startNow);
      if (startWas) {
        var we = card.querySelector('.price-was'); if (we) we.textContent = inr(startWas);
        var oe = card.querySelector('.price-off'); if (oe) oe.textContent = Math.round((1 - startNow / startWas) * 100) + '% OFF';
      }
    }
  });

  // 4) Comparison table starting prices
  document.querySelectorAll('[data-startprice]').forEach(function (cell) {
    var pr = products[cell.getAttribute('data-startprice')];
    if (!pr) return;
    var start = 0;
    if (pr.base) start = +pr.base.now;
    else if (pr.variants) {
      var nows = Object.keys(pr.variants).map(function (k) { return +pr.variants[k].now; }).filter(Boolean);
      if (nows.length) start = Math.min.apply(null, nows);
    }
    if (start) cell.textContent = inr(start);
  });
})();
