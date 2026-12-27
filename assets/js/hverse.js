/* HVerse topic filtering + empty states — no dependencies. */
(function () {
  var root = document.querySelector('.hverse-page');
  if (!root) return;
  var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-filter]'));
  var cards = Array.prototype.slice.call(root.querySelectorAll('.hv-filterable'));
  var empty = root.querySelector('[data-filter-empty]');
  if (!buttons.length) return;

  var labels = {
    all: 'All topics',
    consciousness: 'Consciousness',
    spirituality: 'Spirituality',
    yoga: 'Yoga',
    ayurveda: 'Ayurveda',
    science: 'Science',
    news: 'News',
    discoveries: 'Discoveries'
  };

  function applyFilter(filter) {
    var visible = 0;
    cards.forEach(function (card) {
      var topics = (card.getAttribute('data-pillar') || '').split(/\s+/);
      var isComing = card.classList.contains('is-coming') || card.getAttribute('data-status') === 'coming';
      var show;
      if (filter === 'all') {
        show = true;
      } else if (isComing) {
        show = false;
      } else {
        show = topics.indexOf(filter) !== -1;
      }
      card.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach(function (button) {
      var active = button.getAttribute('data-filter') === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active && button.scrollIntoView) {
        try { button.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      }
    });
    if (empty) {
      var hasLive = visible > 0;
      empty.hidden = hasLive;
      empty.classList.toggle('is-visible', !hasLive);
      var name = labels[filter] || filter;
      empty.innerHTML = 'No published pieces in <strong>' + name + '</strong> yet. <a href="#" data-reset-filter>Browse all topics</a>, or explore Consciousness and Science while we grow this shelf.';
      var reset = empty.querySelector('[data-reset-filter]');
      if (reset) {
        reset.addEventListener('click', function (e) {
          e.preventDefault();
          applyFilter('all');
        });
      }
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      applyFilter(button.getAttribute('data-filter') || 'all');
    });
  });

  root.querySelectorAll('[data-copy-link]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = btn.getAttribute('data-copy-link') || window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          var prev = btn.textContent;
          btn.textContent = 'Copied';
          setTimeout(function () { btn.textContent = prev; }, 1600);
        });
      }
    });
  });
})();

/* Accessible horizontal Featured Exploration slider. */
(function () {
  var track = document.querySelector('[data-featured-track]');
  if (!track) return;
  var prev = document.querySelector('[data-featured-prev]');
  var next = document.querySelector('[data-featured-next]');
  var progress = document.querySelector('[data-featured-progress]');
  var slides = Array.prototype.slice.call(track.querySelectorAll('.hv-featured-slide'));
  function activeIndex() {
    if (!slides.length) return 0;
    var nearest = 0, distance = Infinity;
    slides.forEach(function (slide, index) {
      var d = Math.abs(slide.offsetLeft - track.scrollLeft);
      if (d < distance) { distance = d; nearest = index; }
    });
    return nearest;
  }
  function update() {
    var index = activeIndex();
    if (progress) progress.style.transform = 'translateX(' + (index * 100) + '%)';
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index >= slides.length - 1;
  }
  var timer = null;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused = reduceMotion;
  var carousel = track.closest('.hv-featured-section') || track;

  function scrollToIndex(index, behavior) {
    if (!slides[index]) return;
    track.scrollTo({ left: slides[index].offsetLeft, behavior: behavior || (reduceMotion ? 'auto' : 'smooth') });
  }
  function move(direction, wrap) {
    var current = activeIndex();
    var index = current + direction;
    if (wrap) index = (index + slides.length) % slides.length;
    else index = Math.max(0, Math.min(slides.length - 1, index));
    scrollToIndex(index);
  }
  function stopAutoplay() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }
  function startAutoplay() {
    stopAutoplay();
    if (paused || reduceMotion || slides.length < 2 || document.hidden) return;
    timer = window.setInterval(function () { move(1, true); }, 5000);
  }
  if (prev) prev.addEventListener('click', function () { move(-1, false); startAutoplay(); });
  if (next) next.addEventListener('click', function () { move(1, false); startAutoplay(); });
  track.addEventListener('scroll', update, { passive: true });
  carousel.addEventListener('mouseenter', function () { stopAutoplay(); });
  carousel.addEventListener('mouseleave', startAutoplay);
  carousel.addEventListener('focusin', stopAutoplay);
  carousel.addEventListener('focusout', function (event) {
    if (!carousel.contains(event.relatedTarget)) startAutoplay();
  });
  track.addEventListener('touchstart', stopAutoplay, { passive: true });
  track.addEventListener('touchend', startAutoplay, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopAutoplay(); else startAutoplay();
  });
  window.addEventListener('resize', update);
  update();
  startAutoplay();
})();


/* Article-page share controls: bind independently of topic filters. */
(function () {
  var articleRoot = document.querySelector('.hverse-page');
  if (!articleRoot || articleRoot.querySelector('[data-filter]')) return;
  articleRoot.querySelectorAll('[data-copy-link]').forEach(function (button) {
    button.addEventListener('click', function () {
      var url = button.getAttribute('data-copy-link') || window.location.href;
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        button.textContent = 'Copy unavailable';
        return;
      }
      navigator.clipboard.writeText(url).then(function () {
        var original = button.textContent;
        button.textContent = 'Copied';
        window.setTimeout(function () { button.textContent = original; }, 1600);
      }).catch(function () {
        button.textContent = 'Copy unavailable';
      });
    });
  });
})();
