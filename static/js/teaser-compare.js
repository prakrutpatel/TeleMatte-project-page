/* Teaser: input and MediaPipe as plain panes, RVM and VideoMaMa as before/after sliders, all from one video.
 *
 * The video is a grid of equal panes (data-cols x data-rows) cut from the same frame, so every pane stays in sync.
 * Markup:
 *   <div class="tz" data-video="....mp4" data-poster="..._poster.jpg" data-cols="3" data-rows="2">
 *     <div class="vc-pane"><canvas data-pane="0"></canvas>...</div>                      plain pane
 *     <div class="vc-pane vc-split" data-pre="2" data-ft="3"><canvas></canvas>          slider: pre | ft
 *       <div class="vc-handle"><span class="vc-knob"></span></div> ...</div>
 *   </div>
 * Uses the .vc-* styles of video-compare.js. The <video> is hidden and appended to <body>; it plays while the
 * teaser is on screen.
 */
(function () {
  'use strict';

  function Teaser(el) {
    var self = this;
    this.el = el;
    this.cols = parseInt(el.dataset.cols || '3', 10);
    this.rows = parseInt(el.dataset.rows || '2', 10);
    this.plain = Array.prototype.map.call(el.querySelectorAll('canvas[data-pane]'), function (c) {
      return { canvas: c, pane: parseInt(c.dataset.pane, 10) };
    });
    this.sliders = Array.prototype.map.call(el.querySelectorAll('.vc-split[data-pre]'), function (pane) {
      var s = { pane: pane, canvas: pane.querySelector('canvas'), handle: pane.querySelector('.vc-handle'),
                pre: parseInt(pane.dataset.pre, 10), ft: parseInt(pane.dataset.ft, 10), split: 0.5 };
      self.bindDrag(s);
      self.setSplit(s, 0.5);
      return s;
    });
    this.ready = false;
    this.visible = false;

    this.poster = new Image();
    this.poster.onload = function () { self.size(self.poster.naturalWidth, self.poster.naturalHeight); self.draw(); };
    this.poster.src = el.dataset.poster;

    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none;';
    v.addEventListener('loadeddata', function () { self.size(v.videoWidth, v.videoHeight); self.ready = true; self.draw(); });
    v.src = el.dataset.video;
    document.body.appendChild(v);
    this.video = v;
  }

  Teaser.prototype.size = function (w, h) {
    var pw = Math.round(w / this.cols), ph = Math.round(h / this.rows);
    if (this.pw === pw && this.ph === ph) return;
    this.pw = pw; this.ph = ph;
    this.plain.forEach(function (p) { p.canvas.width = pw; p.canvas.height = ph; });
    this.sliders.forEach(function (s) { s.canvas.width = pw; s.canvas.height = ph; });
  };

  Teaser.prototype.pane = function (ctx, src, i, f0, f1) {
    var c = i % this.cols, r = Math.floor(i / this.cols), pw = this.pw, ph = this.ph;
    var x0 = Math.round(f0 * pw), x1 = Math.round(f1 * pw);
    if (x1 <= x0) return;
    ctx.drawImage(src, c * pw + x0, r * ph, x1 - x0, ph, x0, 0, x1 - x0, ph);
  };

  Teaser.prototype.source = function () {
    if (this.ready) return this.video;
    return this.poster.complete && this.poster.naturalWidth ? this.poster : null;
  };

  Teaser.prototype.drawSlider = function (s, src) {
    var ctx = s.canvas.getContext('2d');
    this.pane(ctx, src, s.pre, 0, s.split);
    this.pane(ctx, src, s.ft, s.split, 1);
  };

  Teaser.prototype.draw = function () {
    var src = this.source(), self = this;
    if (!src || !this.pw) return;
    this.plain.forEach(function (p) { self.pane(p.canvas.getContext('2d'), src, p.pane, 0, 1); });
    this.sliders.forEach(function (s) { self.drawSlider(s, src); });
  };

  Teaser.prototype.setSplit = function (s, f) {
    s.split = Math.min(1, Math.max(0, f));
    s.handle.style.left = (s.split * 100) + '%';
    var src = this.source();
    if (src && this.pw) this.drawSlider(s, src);
  };

  Teaser.prototype.bindDrag = function (s) {
    var self = this, pane = s.pane, dragging = false;
    function at(e) {
      var r = pane.getBoundingClientRect();
      self.setSplit(s, (e.clientX - r.left) / r.width);
    }
    pane.addEventListener('pointerdown', function (e) {
      dragging = true;
      if (pane.setPointerCapture) pane.setPointerCapture(e.pointerId);
      at(e);
    });
    pane.addEventListener('pointermove', function (e) { if (dragging) at(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
      pane.addEventListener(t, function () { dragging = false; });
    });
    pane.addEventListener('dragstart', function (e) { e.preventDefault(); });
    pane.tabIndex = 0;
    pane.setAttribute('role', 'slider');
    pane.setAttribute('aria-label', 'Pretrained vs + TeleMatte split');
    pane.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        self.setSplit(s, s.split + (e.key === 'ArrowLeft' ? -0.05 : 0.05));
      }
    });
  };

  Teaser.prototype.checkVisible = function () {
    var r = this.el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var vis = !document.hidden && r.height > 0 && r.bottom > 0 && r.top < vh;
    if (vis === this.visible) return;
    this.visible = vis;
    if (vis) { var p = this.video.play(); if (p && p.catch) p.catch(function () {}); }
    else this.video.pause();
  };

  function init() {
    var all = Array.prototype.map.call(document.querySelectorAll('.tz'), function (el) { return new Teaser(el); });
    if (!all.length) return;
    var check = function () { all.forEach(function (t) { t.checkVisible(); }); };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    document.addEventListener('visibilitychange', check);
    (function loop() {
      all.forEach(function (t) { if (t.visible && t.ready) t.draw(); });
      requestAnimationFrame(loop);
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
