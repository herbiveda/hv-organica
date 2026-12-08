/* HVerse topic filtering — progressively enhanced, no dependencies. */
(function () {
  var root = document.querySelector('.hverse-page');
  if (!root) return;
  var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-filter]'));
  var cards = Array.prototype.slice.call(root.querySelectorAll('.hv-filterable'));
  var empty = root.querySelector('[data-filter-empty]');
  if (!buttons.length || !cards.length) return;

  function applyFilter(filter) {
    var visible = 0;
    cards.forEach(function (card) {
      var topics = (card.getAttribute('data-pillar') || '').split(/\s+/);
      var show = filter === 'all' || topics.indexOf(filter) !== -1;
      card.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach(function (button) {
      var active = button.getAttribute('data-filter') === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (empty) empty.hidden = visible > 0;
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      applyFilter(button.getAttribute('data-filter') || 'all');
    });
  });
})();
