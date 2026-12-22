# BAC Studio (découpe figures WebP)

Outil local (hors APK) pour découper les figures des sujets BAC depuis des PDF, puis générer des WebP optimisés + `public/bac/manifest.json`.

## Prérequis (Windows)
- Python 3.10+ installé
- Dépendances (roues binaires, sans outil système lourd) :

```powershell
cd "C:\Users\pc\Desktop\Boussol\Finish app V1.0"
python -m pip install -r tools/bac-studio/requirements.txt
```

## Dossiers PDF locaux (hors Git)
Placer les PDF originaux ici (ignorés par Git / hors APK) :
- `raw-bac-pdfs/SN/`  -> filière normalisée `se` (علوم تجريبية)
- `raw-bac-pdfs/M/`   -> filière normalisée `m` (رياضيات)

## Lancer le studio
```powershell
cd "C:\Users\pc\Desktop\Boussol\Finish app V1.0"
python tools/bac-studio/server.py
```
Puis ouvrir : http://127.0.0.1:8765

## Utilisation rapide
1. Choisir filière (`SN -> se` / `M -> m`) et le PDF.
2. Choisir la page (rendu 300 DPI, cache local `.cache/`).
3. Tracer un rectangle à la souris sur la figure (molette/zoom + `R` pour reset).
4. Sélectionner Année / Sujet / Exercice / Document / Sous-figure.
5. `Entrée` ou bouton **Enregistrer**.
6. Le backend rogne les marges blanches, plafonne à 1000px, compresse en WebP, écrit dans `public/bac/...` et met à jour `public/bac/manifest.json`.

## Packs offlines 2013–2022 (hors APK)
Les figures 2013–2022 vont dans `bac-packs-src/` (jamais `public/bac/`). Pour générer les ZIP + catalogue R2 :

```powershell
python tools/bac-studio/build_packs.py
```
Sortie : `dist-packs/*.zip` + `dist-packs/packs-catalog.json` (upload R2) et miroir `public/bac/packs-meta.json`.
Configurer `VITE_BAC_PACKS_BASE_URL` avec l'URL publique R2 pour activer le téléchargement dans l'appli.

## Audit / rebuild manifest
```powershell
python tools/bac-studio/compress_and_audit.py --audit
python tools/bac-studio/compress_and_audit.py --rebuild-manifest
python tools/bac-studio/compress_and_audit.py --self-test
```

## Sortie (APK)
- Uniquement `public/bac/**/*.webp` + `public/bac/manifest.json`
- **Aucun PDF** dans `public/` ni `dist/`.
