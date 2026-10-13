/* =========================================================
   REJUVRA — Mattress configurator
   Reads product config from <script id="product-config" type="application/json">
   Renders into #configurator and updates price in [data-price-now]/[data-price-was]/[data-price-off]
   Exposes window.RejuvraConfig = { name, size, thickness, dims, price, was }
========================================================= */
(function () {
  function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }

  function readConfig() {
    var el = document.getElementById('product-config');
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }

  function thicknessMult(inches) {
    // 6" is the baseline (×1.0). Scales roughly linearly with material cost.
    var m = { 5: 0.9, 6: 1.0, 7: 1.12, 8: 1.25, 9: 1.38, 10: 1.5, 11: 1.62, 12: 1.75 };
    return m[inches] || 1;
  }

  function render(cfg) {
    var mount = document.getElementById('configurator');
    if (!mount) return;

    var state = {
      size: cfg.sizes[0].name,
      thickness: cfg.thicknesses[0],
      mode: 'standard',               // 'standard' | 'custom'
      preset: 0,                      // index into current size.presets
      customW: cfg.sizes[0].presets[0].w,
      customL: cfg.sizes[0].presets[0].l
    };

    // Build steps HTML shell
    mount.innerHTML =
      '<div class="cfg">'
      // Step 1 - size
      + '<div class="cfg-step"><div class="step-head"><span class="step-num">1</span><span class="step-label">Choose mattress size</span></div><div class="cfg-opts" data-group="size"></div></div>'
      // Step 2 - thickness
      + '<div class="cfg-step"><div class="step-head"><span class="step-num">2</span><span class="step-label">Choose thickness</span></div><div class="cfg-opts" data-group="thickness"></div></div>'
      // Step 3 - dimensions
      + '<div class="cfg-step"><div class="step-head"><span class="step-num">3</span><span class="step-label">Choose dimensions</span></div>'
      + '<div class="cfg-tabs" role="tablist"><button class="cfg-tab active" data-mode="standard">Standard sizes</button><button class="cfg-tab" data-mode="custom">Custom size</button></div>'
      + '<div class="cfg-opts" data-group="preset"></div>'
      + '<div class="cfg-custom" style="display:none">'
      +   '<div class="fld"><label>Width (inches)</label><input type="number" min="24" max="84" step="0.5" data-field="w"></div>'
      +   '<span class="unit">×</span>'
      +   '<div class="fld"><label>Length (inches)</label><input type="number" min="60" max="84" step="0.5" data-field="l"></div>'
      + '</div>'
      + '<p class="cfg-note" data-note></p>'
      + '</div>'
      // Live summary
      + '<div class="cfg-summary"><span>Your selection: <b data-sel></b></span><span>Thickness: <b data-selt></b></span></div>'
      + '</div>';

    var sizeHost = mount.querySelector('[data-group="size"]');
    var thickHost = mount.querySelector('[data-group="thickness"]');
    var presetHost = mount.querySelector('[data-group="preset"]');
    var customHost = mount.querySelector('.cfg-custom');
    var tabs = mount.querySelectorAll('.cfg-tab');
    var selEl = mount.querySelector('[data-sel]');
    var seltEl = mount.querySelector('[data-selt]');
    var noteEl = mount.querySelector('[data-note]');
    var wIn = mount.querySelector('[data-field="w"]');
    var lIn = mount.querySelector('[data-field="l"]');

    // Size buttons
    cfg.sizes.forEach(function (s) {
      var b = document.createElement('button');
      b.className = 'cfg-opt' + (s.name === state.size ? ' active' : '');
      b.type = 'button';
      b.innerHTML = s.name + '<small>' + s.hint + '</small>';
      b.addEventListener('click', function () { state.size = s.name; state.preset = 0; var p = currentSize().presets[0]; state.customW = p.w; state.customL = p.l; refresh(); });
      sizeHost.appendChild(b);
    });

    // Thickness buttons
    cfg.thicknesses.forEach(function (t) {
      var b = document.createElement('button');
      b.className = 'cfg-opt' + (t === state.thickness ? ' active' : '');
      b.type = 'button';
      b.innerHTML = t + '"<small>thickness</small>';
      b.addEventListener('click', function () { state.thickness = t; refresh(); });
      thickHost.appendChild(b);
    });

    // Tabs
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { state.mode = t.dataset.mode; refresh(); });
    });

    wIn.addEventListener('input', function () { state.customW = parseFloat(wIn.value) || 0; refresh(); });
    lIn.addEventListener('input', function () { state.customL = parseFloat(lIn.value) || 0; refresh(); });

    function currentSize() {
      for (var i = 0; i < cfg.sizes.length; i++) if (cfg.sizes[i].name === state.size) return cfg.sizes[i];
      return cfg.sizes[0];
    }

    function renderPresets() {
      var s = currentSize();
      presetHost.innerHTML = '';
      s.presets.forEach(function (p, i) {
        var b = document.createElement('button');
        b.className = 'cfg-opt' + (i === state.preset ? ' active' : '');
        b.type = 'button';
        b.innerHTML = p.w + '" × ' + p.l + '"<small>' + (p.label || 'standard') + '</small>';
        b.addEventListener('click', function () { state.preset = i; state.customW = p.w; state.customL = p.l; refresh(); });
        presetHost.appendChild(b);
      });
    }

    function updateActive(groupHost, matcher) {
      Array.prototype.forEach.call(groupHost.children, function (btn, i) { btn.classList.toggle('active', matcher(btn, i)); });
    }

    function compute() {
      var s = currentSize();
      var p = s.presets[state.preset] || s.presets[0];
      var w, l;
      if (state.mode === 'custom') { w = state.customW; l = state.customL; } else { w = p.w; l = p.l; }
      var area = Math.max(1, w * l);
      var baseArea = cfg.baseArea || 2592;      // Single 72×36
      var tm = thicknessMult(state.thickness);
      var now = cfg.base.now * tm * (area / baseArea);
      var was = cfg.base.was * tm * (area / baseArea);
      // round to nearest 100
      now = Math.round(now / 100) * 100;
      was = Math.round(was / 100) * 100;
      return { w: w, l: l, now: now, was: was };
    }

    function refresh() {
      updateActive(sizeHost, function (btn, i) { return cfg.sizes[i].name === state.size; });
      updateActive(thickHost, function (btn, i) { return cfg.thicknesses[i] === state.thickness; });

      // dim mode
      if (state.mode === 'standard') {
        tabs[0].classList.add('active'); tabs[1].classList.remove('active');
        presetHost.style.display = 'flex';
        customHost.style.display = 'none';
        renderPresets();
      } else {
        tabs[1].classList.add('active'); tabs[0].classList.remove('active');
        presetHost.style.display = 'none';
        customHost.style.display = 'flex';
        wIn.value = state.customW; lIn.value = state.customL;
      }

      var c = compute();
      var sizeDim = c.w + '" × ' + c.l + '"';
      selEl.textContent = state.size + ' · ' + sizeDim + (state.mode === 'custom' ? ' (custom)' : '');
      seltEl.textContent = state.thickness + '"';
      noteEl.textContent = state.mode === 'custom'
        ? 'Custom orders are made-to-measure and ship in 7–10 days. Not eligible for size exchange.'
        : 'Ships compressed in a box within 2–4 business days.';

      // Price displays
      var now = document.querySelector('[data-price-now]');
      var was = document.querySelector('[data-price-was]');
      var off = document.querySelector('[data-price-off]');
      if (now) now.textContent = inr(c.now);
      if (was) was.textContent = inr(c.was);
      if (off && c.was) off.textContent = Math.max(1, Math.round((1 - c.now / c.was) * 100)) + '% OFF';

      window.RejuvraConfig = {
        name: cfg.name, size: state.size, thickness: state.thickness + '"',
        dims: sizeDim, custom: state.mode === 'custom',
        price: c.now, was: c.was
      };
    }

    refresh();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var cfg = readConfig();
    if (cfg) render(cfg);
  });
})();
