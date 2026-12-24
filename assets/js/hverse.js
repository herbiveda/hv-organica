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
