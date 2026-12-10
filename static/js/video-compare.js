/* Input + before/after slider for the comparison carousels.
 *
 * Each video is a 4x4 grid of equal panes, all from the same frame, so every pane stays in sync:
 *   pane 0          input
 *   pane 1 + 2k     method k, pretrained
 *   pane 2 + 2k     method k, + TeleMatte
 * pane 13 is MediaPipe and panes 14-15 are empty. The left canvas draws pane 0. The right canvas draws the selected method's
 * pretrained pane, with its + TeleMatte pane on the right of the draggable split.
 *
 * Markup (one per carousel slide):
 *   <div class="vc" data-video="....mp4" data-poster="..._poster.jpg">
 *     <div class="vc-pane"><canvas class="vc-input"></canvas><span class="vc-tag">Input</span></div>
 *     <div class="vc-pane vc-split"><canvas class="vc-slider"></canvas>
 *       <div class="vc-handle"><span class="vc-knob"></span></div>
 *       <span class="vc-tag vc-tag-left">Pretrained</span><span class="vc-tag vc-tag-right">+ TeleMatte</span></div>
 *   </div>
 * Method buttons: <div class="vc-methods" data-target="<carousel id>"><button data-method="0">...</button>...</div>
 *
 * The <video> elements are hidden and appended to <body>, outside the carousel, so the carousel's
 * "video {width: 100%}" styling and slide cloning never touch them. A video loads when its slide first comes
 * into view, plays while visible and pauses otherwise.
 */
(function () {
  'use strict';
  var COLS = 4, ROWS = 4, MP_PANE = 13;
  var all = [];

  // Left side of each slide: input on top, MediaPipe below, each half the height of the slider pane on the right
  // (which keeps its size). Built here so index.html needs no change; on phones the two sit side by side above it.
  var CSS = [
    '.vc.vc-has-mp { grid-template-columns: calc((100% - 0.5rem) / 4) calc((100% - 0.5rem) / 2); justify-content: center; }',
    '.vc-has-mp .vc-left { position: relative; min-width: 0; }',
    '.vc-has-mp .vc-stack { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; flex-direction: column; gap: 0.5rem; }',
    '.vc-has-mp .vc-stack .vc-pane { flex: 1 1 0; min-height: 0; }',
    '.tm-carousel .vc-has-mp .vc-stack .vc-pane canvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; }',
    '@media screen and (max-width: 768px) {',
    '  .vc.vc-has-mp { grid-template-columns: 1fr; }',
    '  .vc-has-mp .vc-stack { position: static; display: grid; grid-template-columns: 1fr 1fr; }',
    '  .tm-carousel .vc-has-mp .vc-stack .vc-pane canvas { position: static; height: auto; }',
    '}'
  ].join('\n');

  function addMediaPipe(el, inputCanvas) {
    // wrap the input pane in a column and add a MediaPipe pane under it
    var inPane = inputCanvas.parentNode;
    var col = document.createElement('div'), stack = document.createElement('div');
    col.className = 'vc-left';
    stack.className = 'vc-stack';
    inPane.parentNode.insertBefore(col, inPane);
    col.appendChild(stack);
    stack.appendChild(inPane);
    var mpPane = document.createElement('div'), c = document.createElement('canvas'), tag = document.createElement('span');
    mpPane.className = 'vc-pane';
    c.className = 'vc-mp';
    c.width = inputCanvas.width; c.height = inputCanvas.height;
    tag.className = 'vc-tag';
    tag.textContent = 'MediaPipe (Google)';
    mpPane.appendChild(c);
    mpPane.appendChild(tag);
    stack.appendChild(mpPane);
    el.classList.add('vc-has-mp');
    return c;
  }

  function Compare(el) {
    this.el = el;
    this.method = 0;
    this.split = 0.5;
    this.inputCanvas = el.querySelector('.vc-input');
    this.mpCanvas = addMediaPipe(el, this.inputCanvas);
    this.sliderCanvas = el.querySelector('.vc-slider');
    this.splitPane = el.querySelector('.vc-split');
    this.handle = el.querySelector('.vc-handle');
    this.carousel = el.closest('.slider-container, .tm-carousel, .carousel');  // the clipping box of the slides
    this.ready = false;     // video has a decoded frame
    this.loaded = false;    // video src assigned
    this.visible = false;

    var self = this;
    this.poster = new Image();
    this.poster.onload = function () { self.size(self.poster.naturalWidth, self.poster.naturalHeight); self.draw(); };
    this.poster.src = el.dataset.poster;

    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none;';
    v.addEventListener('loadeddata', function () { self.size(v.videoWidth, v.videoHeight); self.ready = true; self.draw(); });
    document.body.appendChild(v);
    this.video = v;

    this.bindDrag();
    this.setSplit(0.5);
  }

  Compare.prototype.size = function (w, h) {
    var pw = Math.round(w / COLS), ph = Math.round(h / ROWS);
    if (this.pw === pw && this.ph === ph) return;
    this.pw = pw; this.ph = ph;
    [this.inputCanvas, this.mpCanvas, this.sliderCanvas].forEach(function (c) { c.width = pw; c.height = ph; });
  };

  Compare.prototype.pane = function (ctx, src, i, sx0, sx1) {
    // draw horizontal fraction [sx0, sx1] of pane i at the same place on the canvas
    var c = i % COLS, r = Math.floor(i / COLS), pw = this.pw, ph = this.ph;
    var x0 = Math.round(sx0 * pw), x1 = Math.round(sx1 * pw);
    if (x1 <= x0) return;
    ctx.drawImage(src, c * pw + x0, r * ph, x1 - x0, ph, x0, 0, x1 - x0, ph);
  };

  Compare.prototype.draw = function () {
    if (!this.pw) return;
    var src = this.ready ? this.video : (this.poster.complete && this.poster.naturalWidth ? this.poster : null);
    if (!src) return;
    var a = this.inputCanvas.getContext('2d'), b = this.sliderCanvas.getContext('2d');
    this.pane(a, src, 0, 0, 1);
    this.pane(this.mpCanvas.getContext('2d'), src, MP_PANE, 0, 1);
    this.pane(b, src, 1 + 2 * this.method, 0, this.split);
    this.pane(b, src, 2 + 2 * this.method, this.split, 1);
  };

  Compare.prototype.setSplit = function (f) {
    this.split = Math.min(1, Math.max(0, f));
    this.handle.style.left = (this.split * 100) + '%';
    this.draw();
  };

  Compare.prototype.bindDrag = function () {
    var self = this, pane = this.splitPane, dragging = false;
    function at(e) {
      var r = pane.getBoundingClientRect();
      var x = e.touches ? e.touches[0].clientX : e.clientX;
      self.setSplit((x - r.left) / r.width);
    }
    // keep the carousel from treating a drag on the slider as a swipe
    ['mousedown', 'touchstart', 'pointerdown', 'dragstart'].forEach(function (t) {
      pane.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });
    pane.addEventListener('pointerdown', function (e) {
      dragging = true;
      if (pane.setPointerCapture) pane.setPointerCapture(e.pointerId);
      at(e);
    });
    pane.addEventListener('pointermove', function (e) { if (dragging) { e.stopPropagation(); at(e); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
      pane.addEventListener(t, function () { dragging = false; });
    });
    ['mousemove', 'touchmove'].forEach(function (t) {
      pane.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });
    pane.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // keyboard: arrow keys move the split
    pane.tabIndex = 0;
    pane.setAttribute('role', 'slider');
    pane.setAttribute('aria-label', 'Pretrained vs + TeleMatte split');
    pane.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); e.stopPropagation();
        self.setSplit(self.split + (e.key === 'ArrowLeft' ? -0.05 : 0.05));
      }
    });
  };

  Compare.prototype.checkVisible = function () {
    var r = this.el.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var box = this.carousel ? this.carousel.getBoundingClientRect() : { left: 0, right: vw };
    var left = Math.max(r.left, box.left, 0), right = Math.min(r.right, box.right, vw);
    var top = Math.max(r.top, 0), bottom = Math.min(r.bottom, vh);
    var vis = r.width > 0 && (right - left) > 0.5 * r.width && bottom > top;
    if (vis && !this.loaded) {
      this.loaded = true;
      this.video.preload = 'auto';
      this.video.src = this.el.dataset.video;
      this.video.load();
    }
    if (vis !== this.visible) {
      this.visible = vis;
      if (vis) { var p = this.video.play(); if (p && p.catch) p.catch(function () {}); }
      else this.video.pause();
    }
  };

  function loop() {
    for (var i = 0; i < all.length; i++) if (all[i].visible && all[i].ready) all[i].draw();
    requestAnimationFrame(loop);
  }

  function bindMethods(group) {
    // buttons apply to every slider in the carousel named by data-target (or, failing that, in the same container)
    var target = document.getElementById(group.dataset.target) || group.parentElement;
    var buttons = group.querySelectorAll('[data-method]');
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener('click', function () {
        var m = parseInt(btn.dataset.method, 10);
        Array.prototype.forEach.call(buttons, function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        all.forEach(function (c) {
          if (target && target.contains(c.el)) { c.method = m; c.draw(); }
        });
      });
    });
  }

  function init() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    Array.prototype.forEach.call(document.querySelectorAll('.vc'), function (el) { all.push(new Compare(el)); });
    Array.prototype.forEach.call(document.querySelectorAll('.vc-methods'), bindMethods);
    var check = function () { all.forEach(function (c) { c.checkVisible(); }); };
    check();
    // slides move with CSS transitions, so poll rather than rely on scroll events alone
    setInterval(check, 300);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) all.forEach(function (c) { c.video.pause(); c.visible = false; });
      else check();
    });
    requestAnimationFrame(loop);
  }

  // run after index.js has attached the carousels (both use jQuery's ready queue, in script order)
  if (window.jQuery) jQuery(init);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
