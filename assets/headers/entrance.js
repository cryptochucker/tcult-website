// The film owns its timeline. Buffering, background tabs and blocked autoplay
// must never skip a chapter or let the final invitation beat the flames.
(() => {
  const entry = document.querySelector('[data-cinematic-entry]');
  if (!entry) return;
  const film = entry.querySelector('[data-entry-video]');
  const play = entry.querySelector('[data-play-entrance]');
  const skip = entry.querySelector('[data-enter-cinematic]');
  const replay = document.querySelector('[data-replay-cinematic]');
  const chapters = Array.from(entry.querySelectorAll('.cinematic-chapter'));
  const rail = entry.querySelector('.cinematic-entry-rail span');
  const ru = document.documentElement.lang === 'ru';
  const label = play.textContent;
  const active = () => !entry.hidden && !entry.classList.contains('is-closing');
  let finish, hide, stalled, resume, returnTo;

  function sync() {
    if (!active()) return;
    const progress = film.duration ? film.currentTime / film.duration : 0;
    const beat = Math.floor((progress - .045) / .195);
    chapters.forEach((el, i) => el.classList.toggle('on', i === beat));
    entry.classList.toggle('inviting', beat >= chapters.length || film.ended);
    rail.style.transform = 'scaleX(' + progress + ')';
  }

  function close() {
    if (!active()) return;
    clearTimeout(finish);
    clearTimeout(stalled);
    entry.classList.add('is-closing');
    film.pause();
    hide = setTimeout(() => {
      entry.hidden = true;
      document.body.classList.remove('cinematic-open');
      if (returnTo) returnTo.focus({preventScroll:true});
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650);
  }

  function showPlay() {
    if (!active() || film.ended) return;
    play.hidden = false;
    play.textContent = label;
    entry.classList.add('waiting');
  }

  function start() {
    if (!active() || document.hidden) return;
    clearTimeout(stalled);
    stalled = setTimeout(() => {
      if (film.paused || film.readyState < 2) showPlay();
    }, 3500);
    if (film.error) film.load();
    film.muted = true;
    film.playsInline = true;
    film.play()?.catch(() => { if (film.paused) showPlay(); });
  }

  function open() {
    clearTimeout(hide);
    clearTimeout(finish);
    returnTo = document.activeElement === replay ? replay : null;
    entry.classList.remove('is-closing', 'waiting', 'inviting');
    entry.hidden = false;
    document.body.classList.add('cinematic-open');
    play.hidden = true;
    film.currentTime = 0;
    resume = true;
    sync();
    skip.focus({preventScroll:true});
    start();
  }

  film.addEventListener('timeupdate', sync);
  film.addEventListener('playing', () => {
    if (!active()) { film.pause(); return; }
    clearTimeout(stalled);
    entry.classList.remove('waiting');
    play.textContent = ru ? 'Пауза' : 'Pause';
    play.hidden = false;
  });
  film.addEventListener('pause', () => { if (!document.hidden) showPlay(); });
  film.addEventListener('error', showPlay);
  film.addEventListener('ended', () => {
    if (!active()) return;
    play.hidden = true;
    sync();
    finish = setTimeout(close, 3800);
  });
  play.addEventListener('click', () => {
    if (film.paused || entry.classList.contains('waiting')) start();
    else film.pause();
  });
  for (const control of entry.querySelectorAll('[data-enter-cinematic]')) control.addEventListener('click', close);
  replay?.addEventListener('click', open);
  document.addEventListener('visibilitychange', () => {
    if (!active()) return;
    if (document.hidden) {
      resume = !film.paused && !film.ended;
      film.pause();
    } else if (resume || (!film.currentTime && play.hidden)) start();
    else if (!film.ended) showPlay();
  });
  document.addEventListener('keydown', e => {
    if (!active()) return;
    if (e.key === 'Escape') close();
    if (e.key !== 'Tab') return;
    const buttons = [...entry.querySelectorAll('button,a')].filter(el => !el.hidden && getComputedStyle(el).visibility !== 'hidden');
    const index = buttons.indexOf(document.activeElement);
    e.preventDefault();
    buttons[(index + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
  });
  window.addEventListener('hashchange', () => { if (location.hash) close(); });
  // Keep deep links and history navigation direct. Home and a reload always show the film.
  const historyVisit = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  if ((!location.hash && !historyVisit) || new URLSearchParams(location.search).get('cinema') === '1') open();
})();
