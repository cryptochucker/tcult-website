// The hero follows Lore's muted loop. The visitor can pause all three covers.
(() => {
  const video = document.querySelector('[data-motion-background]');
  const control = document.querySelector('[data-video-toggle]');
  const key = 'tcult.headerMotion';
  const ru = document.documentElement.lang === 'ru';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const entry = document.querySelector('[data-cinematic-entry]');
  let paused = false;
  try { paused = localStorage.getItem(key) === 'paused'; } catch {}
  let inView = true;
  function label() {
    control.dataset.playing = String(!video.paused);
    control.title = video.paused
      ? (ru ? 'Включить фоновое видео' : 'Play background video')
      : (ru ? 'Приостановить фоновое видео' : 'Pause background video');
    control.setAttribute('aria-label', control.title);
  }
  function play(el) {
    el.muted = true;
    const request = el.play();
    if (request) request.catch(label);
  }
  function sync() {
    const entering = entry && !entry.hidden;
    if (document.hidden || paused || !inView || entering) video.pause();
    else play(video);
    label();
  }
  function syncOtherClips() {
    document.querySelectorAll('video[autoplay]:not([data-motion-background])').forEach(clip => {
      const isEntry = clip.hasAttribute('data-entry-video');
      if (document.hidden || motion.matches || (isEntry && entry.hidden)) clip.pause();
      else if (isEntry || !paused) play(clip);
      else clip.pause();
    });
  }
  function update() { sync(); syncOtherClips(); }
  control.addEventListener('click', () => {
    paused = !video.paused;
    try { localStorage.setItem(key, paused ? 'paused' : 'play'); } catch {}
    update();
  });
  ['play','playing','pause','error'].forEach(type => video.addEventListener(type, label));
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
  window.addEventListener('storage', e => {
    if (e.key === key) { paused = e.newValue === 'paused'; update(); }
  });
  if (motion.addEventListener) motion.addEventListener('change', syncOtherClips);
  else motion.addListener(syncOtherClips);
  if (entry) new MutationObserver(update).observe(entry, {attributes:true, attributeFilter:['hidden']});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([item]) => { inView = item.isIntersecting; sync(); }).observe(video);
  }
  control.hidden = false;
  update();
})();
