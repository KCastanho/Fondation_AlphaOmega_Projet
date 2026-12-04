"""Vérifications automatiques du site (brief V10, § 6).

Usage : python3 tools/verifier-site.py   (depuis la racine du site)
Prérequis (outil de développement, pas une dépendance du site) :
  pip install playwright && python3 -m playwright install chromium

Contrôle index.html et styleguide.html, en thème clair et sombre, à 320, 375,
768 et 1280 px : débordement horizontal, erreurs de console et requêtes en
échec, contrastes des textes, taille des cibles, titres, libellés, identifiants.
Joue ensuite les parcours utilisateur du § 6.3 et les scénarios du thème sombre.
Code de sortie 0 si tout passe, 1 sinon.
"""
import functools
import http.server
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

RACINE = Path(__file__).resolve().parent.parent
PAGES = ['index.html', 'styleguide.html', 'mentions-legales.html']
LARGEURS = [320, 375, 768, 1280]
ECHECS = []


def echec(msg):
    ECHECS.append(msg)
    print('  ÉCHEC', msg)


def ok(msg):
    print('  ok   ', msg)


# Audit exécuté dans la page : renvoie un dictionnaire de constats.
AUDIT_JS = r"""
() => {
  const parse = c => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (top, under) => ({
    r: top.r * top.a + under.r * (1 - top.a),
    g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const lum = c => {
    const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b);
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const visible = el => {
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false;
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) return false;
    }
    return true;
  };
  // Fond effectif : composition des fonds des ancêtres ; null si une image de fond intervient.
  const fond = el => {
    const pile = [];
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== 'none') return null;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0) { pile.push(c); if (c.a >= 1) break; }
      if (n.tagName === 'DIALOG') break;
    }
    let res = { r: 255, g: 255, b: 255, a: 1 };
    if (pile.length && pile[pile.length - 1].a >= 1) res = pile.pop();
    while (pile.length) res = over(pile.pop(), res);
    return res;
  };
  const contrastes = [];
  const vus = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION', 'svg'].includes(el.tagName)) continue;
    const texte = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim();
    const champ = el.matches('input:not([type=checkbox]):not([type=radio]):not([type=hidden]), select, textarea');
    if (!texte && !champ) continue;
    if (!visible(el)) continue;
    if (el.closest(':disabled, [aria-disabled="true"]')) continue; // composants inactifs : exemptés (WCAG 1.4.3)
    const s = getComputedStyle(el);
    const fg = parse(s.color), bg = fond(el);
    if (!fg || !bg) continue;
    const couleur = fg.a < 1 ? over(fg, bg) : fg;
    const r = ratio(couleur, bg);
    const taille = parseFloat(s.fontSize), gras = Number(s.fontWeight) >= 700;
    const seuil = (taille >= 24 || (taille >= 18.66 && gras)) ? 3 : 4.5;
    if (r < seuil) {
      const cle = (texte || el.tagName).slice(0, 40) + r.toFixed(2);
      if (!vus.has(cle)) { vus.add(cle); contrastes.push(`${r.toFixed(2)}:1 < ${seuil} « ${(texte || '[' + el.tagName + ']').slice(0, 50)} » (${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''})`); }
    }
  }
  // Cibles interactives
  const cibles = [];
  let sous44 = 0;
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex="-1"])')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    const enLigne = el.tagName === 'A' && el.closest('p, li') && getComputedStyle(el).display === 'inline' && el.closest('p');
    const caseLabel = el.matches('input[type=checkbox], input[type=radio]') && el.closest('label');
    if (r.width < 24 || r.height < 24) {
      if (!enLigne && !caseLabel) cibles.push(`${Math.round(r.width)}×${Math.round(r.height)} ${el.tagName.toLowerCase()} « ${(el.textContent || el.getAttribute('aria-label') || el.id || '').trim().slice(0, 30)} »`);
    } else if (r.width < 44 || r.height < 44) sous44++;
  }
  // Titres
  const titres = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')];
  const h1 = titres.filter(h => h.tagName === 'H1').length;
  const sauts = [];
  let prec = 0;
  for (const h of titres) {
    const n = Number(h.tagName[1]);
    if (h.closest('dialog')) continue; // les modales ont leur propre hiérarchie (h2 puis h3)
    if (prec && n > prec + 1) sauts.push(`h${prec} → h${n} « ${h.textContent.trim().slice(0, 40)} »`);
    prec = n;
  }
  // Champs sans libellé
  const sansLibelle = [...document.querySelectorAll('input:not([type=hidden]), select, textarea')]
    .filter(el => !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby'))
    .map(el => el.id || el.name || el.outerHTML.slice(0, 60));
  // Identifiants dupliqués
  const ids = {}; document.querySelectorAll('[id]').forEach(e => ids[e.id] = (ids[e.id] || 0) + 1);
  const doublons = Object.keys(ids).filter(k => ids[k] > 1);
  return {
    debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    contrastes, cibles, sous44, h1, sauts, sansLibelle, doublons,
    fond: getComputedStyle(document.body).backgroundColor,
  };
}
"""


def serveur():
    class Silencieux(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    handler = functools.partial(Silencieux, directory=str(RACINE))
    httpd = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, f'http://127.0.0.1:{httpd.server_address[1]}/'


def lien_favoris():
    return 'https://www.google.com/preferences/favorites?q=alphaomegafondation.com'


def surveiller(page, erreurs):
    page.on('console', lambda m: m.type == 'error' and erreurs.append('console : ' + m.text))
    page.on('pageerror', lambda e: erreurs.append('exception : ' + str(e)))
    page.on('response', lambda r: r.status >= 400 and erreurs.append(f'HTTP {r.status} : {r.url}'))


def audit(page, nom):
    a = page.evaluate(AUDIT_JS)
    if a['debord'] > 0: echec(f'{nom} : débordement horizontal de {a["debord"]} px')
    for c in a['contrastes']: echec(f'{nom} : contraste {c}')
    for c in a['cibles']: echec(f'{nom} : cible < 24 px {c}')
    if a['h1'] != 1: echec(f'{nom} : {a["h1"]} h1')
    for s in a['sauts']: echec(f'{nom} : saut de titre {s}')
    for s in a['sansLibelle']: echec(f'{nom} : champ sans libellé {s}')
    for d in a['doublons']: echec(f'{nom} : id dupliqué {d}')
    return a


def controles_statiques(b, base):
    print('\n== Contrôles par page, thème et largeur')
    for page_nom in PAGES:
        for theme in ['light', 'dark']:
            for w in LARGEURS:
                ctx = b.new_context(viewport={'width': w, 'height': 900}, color_scheme=theme)
                page = ctx.new_page()
                erreurs = []
                surveiller(page, erreurs)
                page.goto(base + page_nom, wait_until='networkidle')
                nom = f'{page_nom} {theme} {w}px'
                n = len(ECHECS)
                a = audit(page, nom)
                for e in erreurs: echec(f'{nom} : {e}')
                if len(ECHECS) == n: ok(f'{nom} (fond {a["fond"]}, {a["sous44"]} cible(s) entre 24 et 44 px)')
                ctx.close()


def verifier(cond, msg):
    (ok if cond else echec)(msg)


def parcours(b, base):
    print('\n== Parcours utilisateur (375 px)')
    ctx = b.new_context(viewport={'width': 375, 'height': 800}, color_scheme='light')
    page = ctx.new_page()
    erreurs = []
    surveiller(page, erreurs)
    page.goto(base + 'index.html', wait_until='networkidle')

    # Menu mobile
    page.click('#menu')
    verifier(page.get_attribute('#menu', 'aria-expanded') == 'true' and page.is_visible('#navlinks'), 'menu mobile : ouverture')
    page.keyboard.press('Escape')
    verifier(page.get_attribute('#menu', 'aria-expanded') == 'false' and not page.is_visible('#navlinks')
             and page.evaluate("document.activeElement.id") == 'menu', 'menu mobile : fermeture par Échap, focus rendu')

    # Carte Enseignant
    page.click('[data-profile="Enseignant"]')
    coches = page.eval_on_selector_all('#topics input:checked', 'els => els.map(e => e.value)')
    verifier(page.input_value('#profile') == 'Enseignant' and sorted(coches) == sorted(['IA', 'Santé mentale', 'Décrochage']),
             f'carte Enseignant : sujets cochés {coches}')
    page.click('#plannerForm button[type=submit]')
    verifier(page.is_visible('#plannerResult') and page.locator('#plannerResult .result-item').count() > 0, 'carte Enseignant : parcours construit')

    # Carte Association → groupe de 6 → réservation
    page.click('[data-profile="Groupe"]')
    verifier(page.input_value('#profile') == 'Groupe' and page.is_visible('#plannerGroup'), 'carte Association : profil Groupe, champ du groupe visible')
    page.fill('#plannerGroup', '6')
    page.click('#plannerForm button[type=submit]')
    page.click('#plannerResult button.btn:not(.secondary)')
    verifier(page.evaluate("document.getElementById('registration').open"), 'réservation : fenêtre ouverte')
    verifier(page.input_value('#regGroup') == '6', 'réservation : 6 participants repris')
    page.fill('#firstName', 'Camille')
    page.fill('#email', 'camille@example.com')
    page.click('#regForm button[type=submit]')
    merci = page.text_content('#thanks') or ''
    verifier('pour 6 personnes' in merci, f'réservation : confirmation « {merci.strip()[:80]} »')
    fav = page.locator('#regSuccess .google-favorite a')
    verifier(fav.is_visible() and fav.get_attribute('href') == 'https://www.google.com/preferences/favorites?q=alphaomegafondation.com' and fav.get_attribute('target') == '_blank',
             'confirmation : bouton Favoris Google visible')
    verifier('pas choisi les rappels' in (page.text_content('#googleFavoriteHelp') or ''),
             'confirmation sans rappels : le bouton Favoris est proposé comme alternative')
    audit(page, 'fenêtre de confirmation 375px')
    page.click('#regDone')

    # Étudiant mineur puis majeur
    page.select_option('#profile', 'Étudiant')
    verifier(page.is_visible('#plannerBirth'), 'Étudiant : date de naissance demandée')
    page.fill('#plannerBirth', '2012-05-01')
    page.dispatch_event('#plannerBirth', 'change')
    verifier(page.evaluate("document.getElementById('plannerGated').disabled"), 'Étudiant mineur : formulaire bloqué')
    page.fill('#plannerBirth', '1990-05-01')
    page.dispatch_event('#plannerBirth', 'change')
    verifier(not page.evaluate("document.getElementById('plannerGated').disabled"), 'Étudiant majeur : formulaire débloqué')

    # Filtres et favoris
    page.click('#filters button:has-text("Orientation")')
    themes = page.eval_on_selector_all('#sessions .tag', 'els => els.map(e => e.textContent.split(" · ")[0])')
    verifier(themes and set(themes) == {'Orientation'}, f'filtre Orientation : {len(themes)} session(s)')
    page.click('#sessions [data-save] >> nth=0')
    verifier(page.get_attribute('#sessions [data-save] >> nth=0', 'aria-pressed') == 'true'
             and 'sauvegardée' in (page.text_content('#savedCount') or ''), 'favori ajouté')

    # Vote
    avant = int(page.text_content('.vote >> nth=0 >> strong'))
    page.click('.vote >> nth=0')
    verifier(page.get_attribute('.vote >> nth=0', 'aria-pressed') == 'true' and int(page.text_content('.vote >> nth=0 >> strong')) == avant + 1, 'vote enregistré')

    # Question
    page.fill('#questionText', 'Comment aider les jeunes à choisir leur orientation ?')
    page.click('#questionForm button[type=submit]')
    verifier('Question reçue' in (page.text_content('#questionFeedback') or ''), 'question proposée')

    # Bouton Favoris Google du pied de page
    pied = page.locator('.footer .footer-favorite a')
    verifier(pied.count() == 1 and pied.get_attribute('href') == lien_favoris(), 'pied de page : bouton Favoris Google')

    # Lien Favoris Google à côté des horaires
    lien = page.locator('#infos .detail-link')
    verifier(lien.count() == 1 and lien.get_attribute('href') == 'https://www.google.com/preferences/favorites?q=alphaomegafondation.com', 'infos pratiques : lien Favoris Google près des horaires')

    # Questionnaire de satisfaction
    page.click('#openFeedback')
    page.click('#testFeedback')
    page.check('input[name=rating][value="4"]')
    page.click('#feedbackForm button[type=submit]')
    verifier(page.is_visible('#feedbackSuccess'), 'questionnaire de satisfaction envoyé')
    page.click('#feedbackDone')

    for e in erreurs: echec(f'parcours : {e}')
    ctx.close()


def module_accessibilite(b, base):
    print('\n== Module d’accessibilité : contraste renforcé et zoom 200 %')
    for theme in ['light', 'dark']:
        # Zoom 200 % d'une fenêtre de 1280 px = 640 px CSS ; de 640 px = 320 px CSS.
        for w in [320, 640]:
            ctx = b.new_context(viewport={'width': w, 'height': 800}, device_scale_factor=2, color_scheme=theme)
            page = ctx.new_page()
            erreurs = []
            surveiller(page, erreurs)
            page.goto(base + 'index.html', wait_until='networkidle')
            page.click('#a11yToggle')
            page.check('#a11yContrast')
            nom = f'contraste renforcé, système {theme}, {w} px CSS'
            verifier(page.evaluate("document.documentElement.classList.contains('a11y-contrast')"), f'{nom} : mode actif')
            verifier(page.evaluate("getComputedStyle(document.body).backgroundColor") == 'rgb(255, 255, 255)', f'{nom} : rendu clair')
            verifier(not page.is_visible('#themeToggle'), f'{nom} : bouton de thème masqué')
            page.click('#a11yClose')
            page.wait_for_timeout(400)  # fin des transitions de couleur (200 ms)
            audit(page, nom)
            page.click('#a11yToggle')
            page.uncheck('#a11yContrast')
            page.click('#a11yClose')
            attendu = 'rgb(21, 17, 28)' if theme == 'dark' else 'rgb(255, 255, 255)'
            verifier(page.evaluate("getComputedStyle(document.body).backgroundColor") == attendu and page.is_visible('#themeToggle'),
                     f'{nom} : désactivé, thème précédent restauré et bouton visible')
            for e in erreurs: echec(f'{nom} : {e}')
            ctx.close()


def clavier_panneau(b, base):
    print('\n== Module d’accessibilité au clavier (Tab puis Entrée)')
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    page = ctx.new_page()
    page.goto(base + 'index.html', wait_until='networkidle')
    page.focus('#a11yToggle')
    page.keyboard.press('Enter')
    verifier(page.evaluate("!document.getElementById('a11yPanel').hidden"), 'Entrée sur le bouton flottant : panneau ouvert')
    for case, classe in [('#a11yContrast', 'a11y-contrast'), ('#a11ySpacing', 'a11y-spacing'), ('#a11yLinks', 'a11y-links'), ('#a11yMotion', 'a11y-nomotion')]:
        page.focus(case)
        page.keyboard.press('Enter')
        actif = page.evaluate(f"document.documentElement.classList.contains('{classe}')")
        page.keyboard.press('Space')
        inactif = not page.evaluate(f"document.documentElement.classList.contains('{classe}')")
        verifier(actif and inactif, f'{case} : Entrée coche, Espace décoche')
    page.focus('#a11yReset')
    page.keyboard.press('Tab')
    verifier(page.evaluate("document.activeElement.id") == 'a11yClose', 'Tab après le dernier réglage : retour au début du panneau')
    page.keyboard.press('Shift+Tab')
    verifier(page.evaluate("document.activeElement.id") == 'a11yReset', 'Maj+Tab sur le premier élément : dernier réglage')
    page.keyboard.press('Escape')
    verifier(page.evaluate("document.getElementById('a11yPanel').hidden") and page.evaluate("document.activeElement.id") == 'a11yToggle',
             'Échap : panneau fermé, focus rendu au bouton flottant')
    ctx.close()


def theme_sombre(b, base):
    print('\n== Thème sombre (§ 5)')
    fond = "getComputedStyle(document.body).backgroundColor"
    meta = "document.querySelector('meta[name=theme-color]').content"
    for page_nom in PAGES:
        # Système clair
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}, color_scheme='light')
        page = ctx.new_page()
        page.goto(base + page_nom, wait_until='networkidle')
        verifier(page.evaluate(fond) == 'rgb(255, 255, 255)' and page.get_attribute('#themeToggle', 'aria-pressed') == 'false',
                 f'{page_nom} système clair : fond blanc, aria-pressed=false')
        page.click('#themeToggle')
        verifier(page.evaluate(fond) == 'rgb(21, 17, 28)' and page.get_attribute('#themeToggle', 'aria-pressed') == 'true'
                 and page.evaluate(meta) == '#15111c', f'{page_nom} clic : fond #15111c, aria-pressed=true, theme-color #15111c')
        page.reload(wait_until='networkidle')
        verifier(page.evaluate(fond) == 'rgb(21, 17, 28)', f'{page_nom} rechargement : reste sombre')
        page.focus('#themeToggle')
        page.keyboard.press('Tab')
        page.keyboard.press('Shift+Tab')
        verifier(page.evaluate("getComputedStyle(document.activeElement).outlineStyle") != 'none', f'{page_nom} sombre : focus visible')
        ctx.close()
        # Système sombre, aucun choix enregistré
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}, color_scheme='dark')
        page = ctx.new_page()
        page.goto(base + page_nom, wait_until='networkidle')
        verifier(page.evaluate(fond) == 'rgb(21, 17, 28)' and page.get_attribute('#themeToggle', 'aria-pressed') == 'true',
                 f'{page_nom} système sombre : sombre d’emblée')
        page.click('#themeToggle')
        page.reload(wait_until='networkidle')
        verifier(page.evaluate(fond) == 'rgb(255, 255, 255)' and page.evaluate("localStorage.getItem('gfe27-theme')") == 'light',
                 f'{page_nom} clic : clair, mémorisé')
        ctx.close()


def main():
    httpd, base = serveur()
    with sync_playwright() as p:
        b = p.chromium.launch()
        controles_statiques(b, base)
        parcours(b, base)
        module_accessibilite(b, base)
        clavier_panneau(b, base)
        theme_sombre(b, base)
        b.close()
    httpd.shutdown()
    print(f'\n{len(ECHECS)} échec(s).')
    sys.exit(1 if ECHECS else 0)


if __name__ == '__main__':
    main()
