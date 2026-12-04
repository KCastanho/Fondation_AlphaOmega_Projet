/* =====================================================================
   ACCESSIBILITÉ — bouton flottant + panneau + lecture à voix haute
   Fichier autonome : il crée lui-même le bouton et le panneau.
   À charger avec : <script src="js/accessibilite.js" defer></script>

   - Lecture à voix haute de toute la page (Web Speech API du navigateur,
     gratuite, sans serveur ni clé API), pause / reprise / arrêt, vitesse
   - Mode "cliquer pour écouter" : lit le texte cliqué
   - Contraste renforcé, espacement (dyslexie),
     soulignement des liens, désactivation des animations
   - Réglages mémorisés dans localStorage (clé "gfe27-a11y")
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- 1. Création du bouton et du panneau ---------- */
  const WIDGET_HTML = `
<button type="button" class="a11y-fab" id="a11yToggle" aria-expanded="false" aria-controls="a11yPanel"
  aria-label="Options d’accessibilité et lecture à voix haute" title="Accessibilité">
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="10.8" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="12" cy="6.4" r="1.75" fill="currentColor"/>
    <path d="M6.6 9.3l5.4 1.1 5.4-1.1M12 10.4v4.1m0 0-2.5 4.9m2.5-4.9 2.5 4.9" fill="none"
      stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
</button>
<section class="a11y-panel" id="a11yPanel" role="dialog" aria-modal="false" aria-labelledby="a11yTitle" hidden>
  <div class="a11y-head">
    <h2 id="a11yTitle" tabindex="-1">Accessibilité</h2>
    <button type="button" class="a11y-x" id="a11yClose" aria-label="Fermer les options d’accessibilité">×</button>
  </div>

  <div class="a11y-group" role="group" aria-labelledby="a11yReadT">
    <h3 id="a11yReadT">Lecture à voix haute</h3>
    <p class="a11y-hint">Faites lire tout le site à voix haute, ou cliquez sur n’importe quel texte pour l’entendre.</p>
    <div class="a11y-row">
      <button type="button" class="a11y-btn a11y-main" id="a11yRead"><span aria-hidden="true">▶ </span>Lire toute la page</button>
      <button type="button" class="a11y-btn" id="a11yPause" disabled>Pause</button>
      <button type="button" class="a11y-btn" id="a11yStop" disabled>Arrêter</button>
    </div>
    <label class="a11y-range" for="a11yRate">Vitesse
      <input type="range" id="a11yRate" min="0.6" max="1.6" step="0.1" value="1">
      <output id="a11yRateOut" for="a11yRate">1×</output>
    </label>
    <label class="a11y-switch"><input type="checkbox" id="a11yClick"> Lire le texte sur lequel je clique</label>
    <p class="a11y-status" id="a11yStatus" role="status" aria-live="polite"></p>
  </div>

  <div class="a11y-group" role="group" aria-labelledby="a11yViewT">
    <h3 id="a11yViewT">Affichage</h3>
    <label class="a11y-switch"><input type="checkbox" id="a11yContrast"> Contraste renforcé</label>
    <label class="a11y-switch"><input type="checkbox" id="a11ySpacing"> Espacement du texte (dyslexie)</label>
    <label class="a11y-switch"><input type="checkbox" id="a11yLinks"> Souligner les liens et les boutons</label>
    <label class="a11y-switch"><input type="checkbox" id="a11yMotion"> Désactiver les animations</label>
  </div>

  <button type="button" class="a11y-btn a11y-reset" id="a11yReset">Réinitialiser les réglages</button>
</section>`;

  function init() {
    if (document.getElementById('a11yToggle')) return; // déjà présent
    document.body.insertAdjacentHTML('beforeend', WIDGET_HTML);

    const root = document.documentElement;
    const q = (s) => document.querySelector(s);
    const fab = q('#a11yToggle');
    const panel = q('#a11yPanel');
    const status = q('#a11yStatus');
    const say = (t) => { status.textContent = t; };

    /* ---------- 2. Réglages (mémorisés) ---------- */
    const KEY = 'gfe27-a11y';
    const DEF = { contrast: false, spacing: false, links: false, motion: false, click: false, rate: 1 };
    let prefs = { ...DEF };
    try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
    // Migration : ne plus appliquer l’ancien réglage de taille.
    delete prefs.size;
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {}
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {} };

    // réglage -> classe posée sur <html> (voir accessibilite.css)
    const TOGGLES = { contrast: 'a11y-contrast', spacing: 'a11y-spacing', links: 'a11y-links', motion: 'a11y-nomotion' };
    const cap = (s) => s[0].toUpperCase() + s.slice(1);

    function apply() {
      for (const k in TOGGLES) {
        root.classList.toggle(TOGGLES[k], prefs[k]);
        q('#a11y' + cap(k)).checked = prefs[k];
      }
      q('#a11yClick').checked = prefs.click;
      q('#a11yRate').value = prefs.rate;
      q('#a11yRateOut').textContent = prefs.rate + '×';
    }
    apply();

    /* ---------- 3. Ouverture / fermeture du panneau ---------- */
    function setOpen(open, returnFocus = true) {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', String(open));
      if (open) q('#a11yTitle').focus();
      else if (returnFocus) fab.focus();
    }
    fab.addEventListener('click', () => setOpen(panel.hidden));
    q('#a11yClose').addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden &&
          (panel.contains(document.activeElement) || document.activeElement === fab)) {
        e.preventDefault();
        setOpen(false);
      }
    });
    document.addEventListener('click', (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !fab.contains(e.target)) setOpen(false, false);
    });

    // Clavier : Entrée coche ou décoche les cases (comme Espace) ;
    // Tab et Maj+Tab bouclent dans le panneau tant qu’il est ouvert (Échap le ferme).
    panel.addEventListener('keydown', (e) => {
      const t = e.target;
      if (e.key === 'Enter' && t.matches('input[type="checkbox"]') && !t.disabled) {
        e.preventDefault();
        t.click(); // déclenche l’événement change, comme un clic
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...panel.querySelectorAll('button, input, select, textarea, a[href]')]
        .filter((el) => !el.disabled && el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (t === first || t === q('#a11yTitle'))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && t === last) { e.preventDefault(); first.focus(); }
    });

    /* ---------- 4. Affichage ---------- */
    for (const k in TOGGLES) {
      q('#a11y' + cap(k)).addEventListener('change', (e) => { prefs[k] = e.target.checked; apply(); save(); });
    }
    q('#a11yReset').addEventListener('click', () => {
      stop(true); prefs = { ...DEF }; apply(); save(); say('Réglages réinitialisés.');
    });

    /* ---------- 5. Lecture à voix haute ---------- */
    const synth = window.speechSynthesis;
    const supported = !!(synth && window.SpeechSynthesisUtterance);

    // Blocs lus, dans l'ordre du document
    const BLOCKS = '.topline,h1,h2,h3,p,li,summary,label.field-label,.eyebrow,.tag,.time,.meta>div,.detail,' +
      '.result-item,.photo-note,.brand,.nav-links a,.btn,.chip,.bookmark,#main a,.footer a,img[alt]';
    // Jamais lus
    const SKIP = '#a11yPanel,#a11yToggle,.skip,#toast,dialog:not([open])';

    const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

    function textOf(el) {
      if (el.tagName === 'IMG') return el.alt ? 'Image : ' + el.alt : '';
      const t = el.getAttribute('aria-label') || el.innerText || '';
      return t.replace(/[↗↓↑＋☰×✓▶]/g, ' ').replace(/\s+/g, ' ').trim(); // retire les flèches décoratives
    }

    // Découpe en phrases (< 200 caractères) : évite que Chrome coupe les longues lectures
    function chunks(t) {
      if (t.length <= 200) return [t];
      const out = [];
      let cur = '';
      for (const s of t.match(/[^.!?…;:]+[.!?…;:]*\s*/g) || [t]) {
        if ((cur + s).length > 200 && cur) { out.push(cur.trim()); cur = ''; }
        cur += s;
      }
      if (cur.trim()) out.push(cur.trim());
      return out;
    }

    function collect(scope) {
      const els = [...scope.querySelectorAll(BLOCKS)].filter((el) => !el.closest(SKIP) && visible(el));
      const top = els.filter((el) => !els.some((o) => o !== el && o.contains(el))); // pas de doublons imbriqués
      const list = [];
      top.forEach((el) => {
        const t = textOf(el);
        if (t) chunks(t).forEach((text) => list.push({ el, text }));
      });
      return list;
    }

    let queue = [], idx = 0, state = 'idle', current = null, marked = null, voice = null;

    const reduced = () => prefs.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;

    function mark(el) {
      if (marked === el) return;
      unmark();
      marked = el;
      el.classList.add('a11y-reading');
      const r = el.getBoundingClientRect();
      if (r.top < 80 || r.bottom > innerHeight - 20) {
        el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
      }
    }
    function unmark() {
      if (marked) { marked.classList.remove('a11y-reading'); marked = null; }
    }

    function pickVoice() {
      const v = synth.getVoices();
      voice = v.find((x) => /^fr[-_]FR/i.test(x.lang)) || v.find((x) => /^fr/i.test(x.lang)) || null;
    }

    function buttons() {
      q('#a11yPause').disabled = state === 'idle';
      q('#a11yStop').disabled = state === 'idle';
      q('#a11yPause').textContent = state === 'paused' ? 'Reprendre' : 'Pause';
    }

    function next() {
      if (state !== 'playing') return;
      if (idx >= queue.length) { stop(true); say('Lecture terminée.'); return; }
      const item = queue[idx];
      mark(item.el);
      const u = new SpeechSynthesisUtterance(item.text);
      u.lang = 'fr-FR';
      if (voice) u.voice = voice;
      u.rate = prefs.rate;
      u.onend = () => { if (u !== current) return; idx++; next(); };
      u.onerror = (e) => {
        if (u !== current || e.error === 'interrupted' || e.error === 'canceled') return;
        idx++; next();
      };
      current = u;
      synth.speak(u);
    }

    function play(list, msg) {
      stop(true);
      if (!list.length) { say('Aucun texte à lire.'); return; }
      queue = list; idx = 0; state = 'playing';
      buttons(); say(msg); next();
    }

    function stop(silent) {
      current = null;
      if (supported) synth.cancel();
      state = 'idle';
      unmark();
      buttons();
      if (!silent) say('Lecture arrêtée.');
    }

    if (!supported) {
      ['#a11yRead', '#a11yClick', '#a11yRate'].forEach((s) => { q(s).disabled = true; });
      say('La lecture vocale n’est pas disponible sur ce navigateur.');
    } else {
      pickVoice();
      if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
      else synth.onvoiceschanged = pickVoice;

      q('#a11yRead').addEventListener('click', () => play(collect(document.body), 'Lecture de la page en cours…'));

      // Pause = on annule et on retient la position (plus fiable que synth.pause() sous Chrome)
      q('#a11yPause').addEventListener('click', () => {
        if (state === 'playing') {
          state = 'paused'; current = null; synth.cancel(); buttons(); say('Lecture en pause.');
        } else if (state === 'paused') {
          state = 'playing'; buttons(); say('Reprise de la lecture…'); next();
        }
      });
      q('#a11yStop').addEventListener('click', () => stop());

      q('#a11yRate').addEventListener('input', (e) => {
        prefs.rate = Number(e.target.value);
        q('#a11yRateOut').textContent = prefs.rate + '×';
        save();
      });

      q('#a11yClick').addEventListener('change', (e) => {
        prefs.click = e.target.checked; save();
        say(prefs.click ? 'Cliquez sur un texte pour l’écouter.' : '');
      });

      // Mode "cliquer pour écouter" (n'empêche pas le clic normal)
      document.addEventListener('click', (e) => {
        if (!prefs.click || e.target.closest(SKIP)) return;
        const el = e.target.closest(BLOCKS) || e.target.closest('button,a,[aria-label]');
        if (!el) return;
        const t = textOf(el);
        if (t) play(chunks(t).map((text) => ({ el, text })), 'Lecture du texte sélectionné…');
      });

      addEventListener('pagehide', () => synth.cancel());
    }
    buttons();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
