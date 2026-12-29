(function () {
  try {
    var params = new URLSearchParams(window.location.search);
    if (![...params.keys()].length) return;
    var robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, follow');
    var link = document.querySelector('link[rel="canonical"]');
    if (link) link.setAttribute('href', 'https://herbiveda.com/contact');
  } catch (e) {}
})();
