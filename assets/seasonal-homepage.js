(() => {
  const film = document.getElementById('world-film');
  const source = film?.querySelector('source');
  const worldFilm = film?.closest('.world-film');
  const soundToggle = document.getElementById('film-sound-toggle');
  if (!film || !source || !worldFilm || !soundToggle) return;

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

  function updateSoundToggle() {
    const muted = film.muted;
    soundToggle.textContent = muted ? 'Sound on' : 'Mute sound';
    soundToggle.setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute sound');
  }

  soundToggle.addEventListener('click', () => {
    film.muted = !film.muted;
    updateSoundToggle();
    if (!film.muted) film.play().catch(() => {
      film.muted = true;
      updateSoundToggle();
    });
  });
  film.addEventListener('volumechange', updateSoundToggle);

  function updateSeasonalFilm() {
    christmasActive = Date.now() < endsAt;
    const media = christmasActive ? christmas : original;
    const mediaChanged = source.getAttribute('src') !== media.src;

    film.setAttribute('aria-label', media.label);
    soundToggle.hidden = !christmasActive;
    worldFilm.style.backgroundImage = reducedMotion.matches && christmasActive
      ? `url("${new URL(christmas.poster, window.location.href).href}")`
      : '';

    if (mediaChanged) {
      if (!christmasActive) film.muted = true;
      source.setAttribute('src', media.src);
      if (media.poster) film.setAttribute('poster', media.poster);
      else film.removeAttribute('poster');
      film.load();
      if (!reducedMotion.matches) film.play().catch(() => {});
    }

    updateSoundToggle();
    clearTimeout(expiryTimer);
    if (christmasActive) expiryTimer = setTimeout(updateSeasonalFilm, Math.max(0, endsAt - Date.now() + 100));
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateSeasonalFilm();
  });
  window.addEventListener('pageshow', updateSeasonalFilm);
  updateSeasonalFilm();
})();
