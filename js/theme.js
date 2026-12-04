/* =====================================================================
   Thème clair / sombre
   - Par défaut : préférence du système (prefers-color-scheme).
   - Le bouton #themeToggle force un thème et le mémorise
     (localStorage, clé "gfe27-theme").
   - Le mode « contraste renforcé » du module d'accessibilité impose
     un rendu clair : le bouton est alors masqué.
   Le script en ligne du <head> applique le choix mémorisé avant
   l'affichage, pour éviter un flash clair.
   ===================================================================== */
(() => {
  const KEY = 'gfe27-theme';
  const root = document.documentElement;
  const btn = document.getElementById('themeToggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const contrast = () => root.classList.contains('a11y-contrast');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : media.matches);

  const sync = () => {
    const dark = isDark() && !contrast();
    if (btn) {
      btn.setAttribute('aria-pressed', String(dark));
      btn.hidden = contrast();
    }
    if (meta) meta.content = dark ? '#15111c' : '#5219ad';
  };

  btn?.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch {}
    sync();
  });

  // Le système change de thème et l'utilisateur n'a rien choisi : on suit.
  media.addEventListener?.('change', () => { if (!stored()) sync(); });

  // Le module d'accessibilité ajoute ou retire .a11y-contrast sur <html>.
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });

  sync();
})();
