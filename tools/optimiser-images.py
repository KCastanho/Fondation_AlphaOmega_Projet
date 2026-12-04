"""Génère les variantes AVIF, WebP et JPEG des photos, le logo réduit.

Usage : python3 tools/optimiser-images.py   (depuis la racine du site)
Prérequis : Pillow >= 11.3 (support AVIF natif) — sinon : pip install pillow-avif-plugin
Les originaux sont conservés dans assets/images/originaux/.
"""
from pathlib import Path
import shutil
from PIL import Image
try:
    import pillow_avif  # noqa: F401  (plugin facultatif pour les anciennes versions de Pillow)
except ImportError:
    pass

DOSSIER = Path('assets/images')
ORIG = DOSSIER / 'originaux'
# nom du fichier JPEG d'origine -> largeurs à produire (la plus grande = largeur native)
PLAN = {
    'eleve-en-classe': [400, 578],
    'eleves-en-classe': [400, 759],
    'lecture': [320, 502],
    'carnets-et-crayons': [400, 660],
}

ORIG.mkdir(exist_ok=True)
for nom, largeurs in PLAN.items():
    src = DOSSIER / f'{nom}.jpg'
    if src.exists():
        shutil.move(src, ORIG / src.name)
    if not (ORIG / f'{nom}.jpg').exists():
        print(f'{nom}.jpg introuvable : ignoré (déjà converti ?)')
        continue
    im = Image.open(ORIG / f'{nom}.jpg').convert('RGB')
    for w in largeurs:
        h = round(im.height * w / im.width)
        r = im if w == im.width else im.resize((w, h), Image.LANCZOS)
        r.save(DOSSIER / f'{nom}-{w}.avif', 'AVIF', quality=55)
        r.save(DOSSIER / f'{nom}-{w}.webp', 'WEBP', quality=78, method=6)
        r.save(DOSSIER / f'{nom}-{w}.jpg', 'JPEG', quality=80, optimize=True, progressive=True)
        print(f'{nom}-{w} : {w}x{h}')

logo = DOSSIER / 'logo-alphaomega.png'
if logo.exists():
    shutil.move(logo, ORIG / logo.name)
logo = ORIG / 'logo-alphaomega.png'
if logo.exists():
    im = Image.open(logo).convert('RGBA')
    r = im.resize((300, round(im.height * 300 / im.width)), Image.LANCZOS)
    r.quantize(colors=64, method=Image.FASTOCTREE).save(DOSSIER / 'logo-alphaomega-300.png', optimize=True)
    print('logo-alphaomega-300.png :', r.size)
