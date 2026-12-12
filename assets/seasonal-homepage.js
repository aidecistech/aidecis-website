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
  const holiday = {
    src: 'assets/media/aidecis-christmas-tree-decision-2026.mp4',
    poster: 'assets/media/aidecis-christmas-tree-poster.jpg',
    label: 'Aidecis Christmas tree decision film, 2026.'
  };
  const dena = {
    src: 'assets/media/aidecis-dena-2026.mp4',
    poster: 'assets/media/aidecis-dena-poster.jpg',
    label: 'Dena, the Aidecis decision executive.'
  };
  // 09:00 Europe/Andorra (CET), Monday 28 December 2026.
  const startsAt = Date.parse('2026-12-28T08:00:00Z');
  // 09:00 Europe/Andorra (CET), Wednesday 6 January 2027.
  const endsAt = Date.parse('2027-01-06T08:00:00Z');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let denaActive = false;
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
    const now = Date.now();
    const holidayActive = now < startsAt;
    denaActive = now >= startsAt && now < endsAt;
    const seasonalActive = holidayActive || denaActive;
    const media = holidayActive ? holiday : denaActive ? dena : original;
    const mediaChanged = source.getAttribute('src') !== media.src;

    film.setAttribute('aria-label', media.label);
    soundToggle.hidden = !seasonalActive;
    worldFilm.style.backgroundImage = reducedMotion.matches && seasonalActive
      ? `url("${new URL(media.poster, window.location.href).href}")`
      : '';

    if (mediaChanged) {
      if (!seasonalActive) film.muted = true;
      source.setAttribute('src', media.src);
      if (media.poster) film.setAttribute('poster', media.poster);
      else film.removeAttribute('poster');
      film.load();
      if (!reducedMotion.matches) film.play().catch(() => {});
    }

    updateSoundToggle();
    clearTimeout(expiryTimer);
    const nextBoundary = now < startsAt ? startsAt : denaActive ? endsAt : null;
    if (nextBoundary) expiryTimer = setTimeout(updateSeasonalFilm, Math.max(0, nextBoundary - now + 100));
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateSeasonalFilm();
  });
  window.addEventListener('pageshow', updateSeasonalFilm);
  updateSeasonalFilm();
})();
