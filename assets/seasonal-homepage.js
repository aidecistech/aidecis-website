(() => {
  const film = document.getElementById('world-film');
  const source = film?.querySelector('source');
  const worldFilm = film?.closest('.world-film');
  const filmIndex = worldFilm?.querySelector('.film-index');
  if (!film || !source || !worldFilm) return;

  const original = {
    src: source.getAttribute('src'),
    poster: film.getAttribute('poster'),
    label: 'Supply chain in motion.'
  };
  const christmas = {
    src: 'assets/media/aidecis-christmas-tree-decision-2026.mp4',
    poster: 'assets/media/aidecis-christmas-tree-poster.jpg',
    label: 'Aidecis Christmas tree decision film, 2026.'
  };
  // 19:00 Europe/Andorra (CET), Sunday 27 December 2026.
  const endsAt = Date.parse('2026-12-27T18:00:00Z');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let christmasActive = false;
  let expiryTimer;

  film.addEventListener('timeupdate', () => {
    if (christmasActive && filmIndex) {
      filmIndex.textContent = 'CHRISTMAS TREE DECISION · 2026';
    }
  });

  function updateSeasonalFilm() {
    christmasActive = Date.now() < endsAt;
    const media = christmasActive ? christmas : original;
    const mediaChanged = source.getAttribute('src') !== media.src;

    film.setAttribute('aria-label', media.label);
    if (filmIndex && christmasActive) filmIndex.textContent = 'CHRISTMAS TREE DECISION · 2026';
    worldFilm.style.backgroundImage = reducedMotion.matches && christmasActive
      ? `url("${new URL(christmas.poster, window.location.href).href}")`
      : '';

    if (mediaChanged) {
      source.setAttribute('src', media.src);
      if (media.poster) film.setAttribute('poster', media.poster);
      else film.removeAttribute('poster');
      film.load();
      if (!reducedMotion.matches) film.play().catch(() => {});
    }

    film.dispatchEvent(new Event('timeupdate'));
    clearTimeout(expiryTimer);
    if (christmasActive) expiryTimer = setTimeout(updateSeasonalFilm, Math.max(0, endsAt - Date.now() + 100));
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateSeasonalFilm();
  });
  window.addEventListener('pageshow', updateSeasonalFilm);
  updateSeasonalFilm();
})();
