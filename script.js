/* REJUVRA — shared interactions */
document.addEventListener('DOMContentLoaded', function () {

  /* Mobile menu */
  var burger = document.querySelector('.hamburger');
  var links = document.querySelector('.nav-links');
  if (burger && links) {
    burger.addEventListener('click', function () { links.classList.toggle('open'); });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { links.classList.remove('open'); });
    });
  }

  /* FAQ accordion */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    if (!q) return;
    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      // optional: close others in same group
      var group = item.closest('.faq');
      if (group) group.querySelectorAll('.faq-item').forEach(function (o) { o.classList.remove('open'); });
      if (!isOpen) item.classList.add('open');
    });
  });

  /* Size & price selector (product detail pages) */
  var selector = document.querySelector('.size-opts');
  if (selector) {
    var priceNow = document.querySelector('[data-price-now]');
    var priceWas = document.querySelector('[data-price-was]');
    var priceOff = document.querySelector('[data-price-off]');

    function fmt(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

    function apply(opt) {
      selector.querySelectorAll('.size-opt').forEach(function (o) { o.classList.remove('active'); });
      opt.classList.add('active');
      var now = parseInt(opt.dataset.now, 10);
      var was = parseInt(opt.dataset.was, 10);
      if (priceNow) priceNow.textContent = fmt(now);
      if (priceWas && was) priceWas.textContent = fmt(was);
      if (priceOff && was) {
        var off = Math.round((1 - now / was) * 100);
        priceOff.textContent = off + '% OFF';
      }
    }

    var opts = selector.querySelectorAll('.size-opt');
    opts.forEach(function (opt) { opt.addEventListener('click', function () { apply(opt); }); });
    if (opts.length) apply(selector.querySelector('.size-opt.active') || opts[0]);
  }

  /* Demo cart buttons */
  document.querySelectorAll('[data-cart]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var orig = b.textContent;
      b.textContent = 'Added ✓';
      b.style.opacity = '.85';
      setTimeout(function () { b.textContent = orig; b.style.opacity = '1'; }, 1400);
    });
  });

  /* Year in footer */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
});
