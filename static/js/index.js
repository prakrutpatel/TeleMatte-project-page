window.HELP_IMPROVE_VIDEOJS = false;

$(document).ready(function() {
  // One slide at a time. No autoplay, so readers can watch a video or study a figure
  // before moving on; no infinite mode, so videos are not duplicated by cloned slides.
  bulmaCarousel.attach('.carousel', {
    slidesToScroll: 1,
    slidesToShow: 1,
    loop: true,
    infinite: false,
    autoplay: false,
    navigation: true,
    pagination: true,
  });
});
