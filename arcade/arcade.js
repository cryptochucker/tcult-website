(() => {
  const app = window.Telegram?.WebApp;
  const ru = (app?.initDataUnsafe?.user?.language_code || navigator.language || '').startsWith('ru');
  if (ru) {
    document.documentElement.lang = 'ru';
    document.querySelector('nav').setAttribute('aria-label', 'Играть в Telegram');
    for (const el of document.querySelectorAll('[data-ru]')) el.textContent = el.dataset.ru;
  }
  if (!app || !app.platform || app.platform === 'unknown') return;
  // Launch the registered Mini Apps. Keep signed Telegram data out of links and logs.
  for (const tile of document.querySelectorAll('[data-game]')) {
    tile.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (app.isVersionAtLeast?.('6.1') && typeof app.openTelegramLink === 'function') {
        try {
          app.openTelegramLink(tile.href);
          event.preventDefault();
        } catch { /* Leave the normal t.me link available. */ }
      }
    });
  }
  app.ready();
  app.expand();
})();
