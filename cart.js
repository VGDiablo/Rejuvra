/* =========================================================
   REJUVRA — self-contained cart (localStorage)
   Works on any page: injects its own styles, drawer & button.
========================================================= */
(function () {
  var KEY = 'rejuvra_cart_v1';
  var cart = [];

  /* ---------- storage ---------- */
  function load() { try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function count() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function total() { return cart.reduce(function (s, i) { return s + i.qty * i.price; }, 0); }

  /* ---------- styles ---------- */
  var css = ''
    + '.rj-fab{position:fixed;right:20px;bottom:20px;z-index:200;width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#c9a24b,#e3c777);color:#1a1407;border:none;cursor:pointer;box-shadow:0 12px 30px rgba(201,162,75,.45);display:flex;align-items:center;justify-content:center}'
    + '.rj-fab svg{width:26px;height:26px}'
    + '.rj-fab .rj-badge{position:absolute;top:-4px;right:-4px;background:#0f1a2e;color:#fff;font-size:12px;font-weight:700;min-width:22px;height:22px;border-radius:11px;display:flex;align-items:center;justify-content:center;padding:0 5px}'
    + '.rj-overlay{position:fixed;inset:0;background:rgba(15,26,46,.5);z-index:210;opacity:0;visibility:hidden;transition:.25s}'
    + '.rj-overlay.open{opacity:1;visibility:visible}'
    + '.rj-drawer{position:fixed;top:0;right:0;height:100%;width:400px;max-width:90vw;background:#faf6ef;z-index:220;transform:translateX(100%);transition:.3s;display:flex;flex-direction:column;box-shadow:-20px 0 50px rgba(15,26,46,.25);font-family:Inter,system-ui,sans-serif}'
    + '.rj-drawer.open{transform:translateX(0)}'
    + '.rj-head{display:flex;align-items:center;justify-content:space-between;padding:20px 22px;border-bottom:1px solid #e7e1d6;background:#0f1a2e;color:#fff}'
    + '.rj-head h3{font-family:"Cormorant Garamond",Georgia,serif;font-size:24px;margin:0;letter-spacing:1px}'
    + '.rj-close{background:none;border:none;color:#fff;font-size:26px;cursor:pointer;line-height:1}'
    + '.rj-items{flex:1;overflow-y:auto;padding:16px 22px}'
    + '.rj-empty{text-align:center;color:#6b7280;padding:50px 10px}'
    + '.rj-item{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid #e7e1d6}'
    + '.rj-thumb{width:54px;height:54px;border-radius:10px;flex:0 0 auto;background:linear-gradient(135deg,#0f1a2e,#16243f);display:flex;align-items:center;justify-content:center;color:#c9a24b;font-family:"Cormorant Garamond",serif;font-weight:700;font-size:18px}'
    + '.rj-it-info{flex:1}'
    + '.rj-it-info b{display:block;color:#0f1a2e;font-size:15px}'
    + '.rj-it-info span{font-size:12.5px;color:#6b7280}'
    + '.rj-it-price{font-weight:700;color:#0f1a2e;font-size:14.5px;margin-top:2px;display:block}'
    + '.rj-qty{display:inline-flex;align-items:center;gap:8px;margin-top:8px;border:1px solid #e7e1d6;border-radius:999px;padding:2px}'
    + '.rj-qty button{width:26px;height:26px;border:none;background:#fff;border-radius:50%;cursor:pointer;font-size:16px;color:#0f1a2e;line-height:1}'
    + '.rj-qty span{min-width:18px;text-align:center;font-size:14px;font-weight:600}'
    + '.rj-rm{background:none;border:none;color:#b54b4b;font-size:12px;cursor:pointer;margin-left:10px}'
    + '.rj-foot{padding:18px 22px 22px;border-top:1px solid #e7e1d6;background:#fff}'
    + '.rj-trow{display:flex;justify-content:space-between;font-size:15px;margin-bottom:6px;color:#3a4253}'
    + '.rj-trow.total{font-size:19px;font-weight:700;color:#0f1a2e;margin:10px 0 14px;font-family:"Cormorant Garamond",serif}'
    + '.rj-btn{display:block;width:100%;text-align:center;padding:14px;border-radius:999px;border:none;cursor:pointer;font-weight:600;font-size:15px;font-family:inherit}'
    + '.rj-btn-gold{background:linear-gradient(135deg,#c9a24b,#e3c777);color:#1a1407}'
    + '.rj-note{font-size:12px;color:#6b7280;text-align:center;margin-top:10px}'
    + '.rj-toast{position:fixed;bottom:92px;right:20px;z-index:230;background:#0f1a2e;color:#fff;padding:12px 18px;border-radius:12px;font-family:Inter,sans-serif;font-size:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);opacity:0;transform:translateY(10px);transition:.25s;pointer-events:none}'
    + '.rj-toast.show{opacity:1;transform:translateY(0)}'
    + '.rj-thanks{text-align:center;padding:30px 10px}'
    + '.rj-thanks .ok{width:56px;height:56px;border-radius:50%;background:#1f9d6b;color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;margin:0 auto 14px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- DOM ---------- */
  var fab = document.createElement('button');
  fab.className = 'rj-fab'; fab.setAttribute('aria-label', 'Open cart');
  fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.4 12.5a2 2 0 0 0 2 1.5h7.2a2 2 0 0 0 2-1.6L21 7H6"/></svg><span class="rj-badge" style="display:none">0</span>';

  var overlay = document.createElement('div'); overlay.className = 'rj-overlay';
  var drawer = document.createElement('aside'); drawer.className = 'rj-drawer';
  drawer.innerHTML =
      '<div class="rj-head"><h3>Your Cart</h3><button class="rj-close" aria-label="Close">&times;</button></div>'
    + '<div class="rj-items"></div>'
    + '<div class="rj-foot"></div>';

  var toast = document.createElement('div'); toast.className = 'rj-toast';

  function mount() {
    document.body.appendChild(fab);
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);
    document.body.appendChild(toast);
  }

  var badge = fab.querySelector('.rj-badge');
  var itemsEl = drawer.querySelector('.rj-items');
  var footEl = drawer.querySelector('.rj-foot');

  /* ---------- render ---------- */
  function renderBadge() {
    var c = count();
    badge.textContent = c;
    badge.style.display = c ? 'flex' : 'none';
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = c; el.style.display = c ? '' : 'none'; });
  }

  function renderItems() {
    if (!cart.length) {
      itemsEl.innerHTML = '<div class="rj-empty"><p style="font-size:16px;color:#0f1a2e;margin-bottom:6px">Your cart is empty</p><p>Add a mattress to get started.</p></div>';
      footEl.innerHTML = '';
      return;
    }
    itemsEl.innerHTML = cart.map(function (it, i) {
      return '<div class="rj-item">'
        + '<div class="rj-thumb">R</div>'
        + '<div class="rj-it-info"><b>' + it.name + '</b><span>' + (it.size || '') + '</span>'
        + '<span class="rj-it-price">' + inr(it.price) + '</span>'
        + '<span class="rj-qty"><button data-dec="' + i + '">&minus;</button><span>' + it.qty + '</span><button data-inc="' + i + '">+</button></span>'
        + '<button class="rj-rm" data-rm="' + i + '">Remove</button>'
        + '</div></div>';
    }).join('');
    footEl.innerHTML =
        '<div class="rj-trow"><span>Subtotal</span><span>' + inr(total()) + '</span></div>'
      + '<div class="rj-trow"><span>Delivery</span><span style="color:#1f9d6b;font-weight:600">FREE</span></div>'
      + '<div class="rj-trow total"><span>Total</span><span>' + inr(total()) + '</span></div>'
      + '<button class="rj-btn rj-btn-gold" data-checkout-btn>Proceed to Checkout</button>'
      + '<p class="rj-note">100-night trial · 10-year warranty · No-Cost EMI</p>';
  }

  function render() { renderBadge(); renderItems(); }

  /* ---------- actions ---------- */
  function open() { overlay.classList.add('open'); drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function close() { overlay.classList.remove('open'); drawer.classList.remove('open'); document.body.style.overflow = ''; }
  function showToast(msg) { toast.textContent = msg; toast.classList.add('show'); setTimeout(function () { toast.classList.remove('show'); }, 1700); }

  function add(item) {
    var found = cart.filter(function (i) { return i.name === item.name && i.size === item.size; })[0];
    if (found) found.qty += 1; else cart.push({ name: item.name, size: item.size || '', price: item.price, qty: 1 });
    save(); render();
  }

  function checkout() {
    if (!cart.length) return;
    itemsEl.innerHTML =
      '<form class="rj-co">'
      + '<p style="font-size:13px;color:#6b7280;margin-bottom:14px">Demo checkout — no real payment is taken.</p>'
      + '<label style="font-size:13px;font-weight:600;color:#0f1a2e">Full name<input required style="width:100%;padding:11px;margin:6px 0 12px;border:1px solid #e7e1d6;border-radius:10px;font-family:inherit"></label>'
      + '<label style="font-size:13px;font-weight:600;color:#0f1a2e">Email<input type="email" required style="width:100%;padding:11px;margin:6px 0 12px;border:1px solid #e7e1d6;border-radius:10px;font-family:inherit"></label>'
      + '<label style="font-size:13px;font-weight:600;color:#0f1a2e">Delivery pin code<input required style="width:100%;padding:11px;margin:6px 0 12px;border:1px solid #e7e1d6;border-radius:10px;font-family:inherit"></label>'
      + '</form>';
    footEl.innerHTML =
        '<div class="rj-trow total"><span>Total</span><span>' + inr(total()) + '</span></div>'
      + '<button class="rj-btn rj-btn-gold" data-place-btn>Place Order</button>';
  }

  function placed() {
    cart = []; save(); renderBadge();
    itemsEl.innerHTML = '<div class="rj-thanks"><div class="ok">✓</div><p style="font-size:19px;color:#0f1a2e;font-family:\'Cormorant Garamond\',serif;font-weight:700">Order confirmed!</p><p style="color:#6b7280;font-size:14px;margin-top:6px">Thank you for choosing Rejuvra. A confirmation will be sent to your email. (Demo order)</p></div>';
    footEl.innerHTML = '<button class="rj-btn rj-btn-gold" data-close-btn>Continue Shopping</button>';
  }

  /* ---------- events ---------- */
  fab.addEventListener('click', function () { renderItems(); open(); });
  overlay.addEventListener('click', close);
  drawer.querySelector('.rj-close').addEventListener('click', close);

  drawer.addEventListener('click', function (e) {
    var t = e.target;
    if (t.dataset.inc !== undefined) { cart[+t.dataset.inc].qty++; save(); render(); }
    else if (t.dataset.dec !== undefined) { var i = +t.dataset.dec; cart[i].qty--; if (cart[i].qty <= 0) cart.splice(i, 1); save(); render(); }
    else if (t.dataset.rm !== undefined) { cart.splice(+t.dataset.rm, 1); save(); render(); }
    else if (t.hasAttribute('data-checkout-btn')) checkout();
    else if (t.hasAttribute('data-place-btn')) { e.preventDefault(); var f = drawer.querySelector('form'); if (f && !f.checkValidity()) { f.reportValidity(); return; } placed(); }
    else if (t.hasAttribute('data-close-btn')) close();
  });

  /* ---------- bind add-to-cart buttons ---------- */
  function detectItem(btn) {
    if (btn.dataset.name) return { name: btn.dataset.name, size: btn.dataset.size || '', price: +btn.dataset.price || 0 };
    // Mattress configurator PDP
    if (window.RejuvraConfig && window.RejuvraConfig.name) {
      var c = window.RejuvraConfig;
      return { name: c.name, size: c.size + ' · ' + c.dims + ' · ' + c.thickness + (c.custom ? ' (custom)' : ''), price: c.price };
    }
    // Legacy PDP: read H1 + active size
    var pdp = document.querySelector('.pdp');
    if (pdp) {
      var name = (pdp.querySelector('h1') || {}).textContent || 'Rejuvra Mattress';
      var active = document.querySelector('.size-opt.active') || document.querySelector('.size-opt');
      var size = active ? (active.childNodes[0].textContent || '').trim() : '';
      var price = active ? +active.dataset.now : 0;
      return { name: name.trim(), size: size, price: price };
    }
    // card context
    var card = btn.closest('.card');
    if (card) {
      var nm = (card.querySelector('h3') || {}).textContent || 'Rejuvra Mattress';
      var pr = (card.querySelector('.price-now') || {}).textContent || '0';
      return { name: nm.trim(), size: '', price: +pr.replace(/[^0-9]/g, '') };
    }
    return { name: 'Rejuvra Mattress', size: '', price: 0 };
  }

  function bind() {
    document.querySelectorAll('[data-cart]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var it = detectItem(btn);
        add(it);
        showToast(it.name + ' added to cart');
        if (btn.hasAttribute('data-checkout')) { renderItems(); open(); }
      });
    });
    document.querySelectorAll('[data-open-cart]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); renderItems(); open(); });
    });
  }

  /* expose */
  window.RejuvraCart = { add: function (i) { add(i); showToast((i.name || 'Item') + ' added'); }, open: function () { renderItems(); open(); }, count: count };

  document.addEventListener('DOMContentLoaded', function () { load(); mount(); render(); bind(); });
})();
