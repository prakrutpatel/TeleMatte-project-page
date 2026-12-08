window.HELP_IMPROVE_VIDEOJS = false;

$(document).ready(function() {
  // One slide at a time. No autoplay, so readers can watch a video or study a figure
  // before moving on; no infinite mode, so videos are not duplicated by cloned slides.
  var carousels = bulmaCarousel.attach('.carousel', {
    slidesToScroll: 1,
    slidesToShow: 1,
    loop: true,
    infinite: false,
    autoplay: false,
    navigation: true,
    pagination: true,
  });

  // Centre the prev/next arrows on the current slide's video/image rather than on the whole slider,
  // whose caption and pagination dots would pull them down. The arrows' horizontal placement is CSS.
  function centerNav(root) {
    var navs = root.querySelectorAll(':scope > .slider-navigation-previous, :scope > .slider-navigation-next');
    // the visible slide is the one aligned with the clipping box (bulma's .is-current lags a slide behind)
    var clipLeft = root.querySelector('.slider').getBoundingClientRect().left, slide = null, best = Infinity;
    Array.prototype.forEach.call(root.querySelectorAll('.slider-item'), function (s) {
      var d = Math.abs(s.getBoundingClientRect().left - clipLeft);
      if (d < best) { best = d; slide = s; }
    });
    var media = slide && slide.querySelector('.vc, .media-slot, video, img');
    if (!media) return;
    var m = media.getBoundingClientRect(), r = root.getBoundingClientRect();
    if (!m.height) return;
    var top = (m.top - r.top + m.height / 2) + 'px';
    Array.prototype.forEach.call(navs, function (n) { n.style.top = top; });
  }

  carousels.forEach(function (c) {
    var root = c.element;
    // .slider clips the slides (CSS), so lift the arrows out of it into the side gutters of the carousel.
    // The carousel keeps its own references to these nodes, so click handling and hiding still work.
    Array.prototype.forEach.call(
      root.querySelectorAll('.slider > .slider-navigation-previous, .slider > .slider-navigation-next'),
      function (n) { root.appendChild(n); });
    var update = function () { centerNav(root); };
    update();
    // slide classes change during the transition, so recentre once it has settled
    c.on('after:show', function () { setTimeout(update, 0); setTimeout(update, 400); });
    // media sizes change as posters, videos and images load, and on resize
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(update);
      Array.prototype.forEach.call(root.querySelectorAll('.slider-item'), function (s) { ro.observe(s); });
    }
  });
  $(window).on('load resize', function () {
    carousels.forEach(function (c) { centerNav(c.element); });
  });
});
