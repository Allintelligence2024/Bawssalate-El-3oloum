# BAC Studio (100 % Bun / Navigateur — zéro Python)

Outil local (hors APK) pour découper les figures des sujets Bac depuis `SN/` (`se`) et `M/` (`m`), générer des WebP optimisés (`max 1000px`, `<= 110 Ko`) et mettre à jour `public/bac/manifest.json`.

## Lancement
```powershell
bun run bac:studio
```
Puis ouvrir : http://127.0.0.1:8765

## Utilisation
1. Choisir filière (`SN -> se` / `M -> m`) et PDF (détection auto année/sujet sur page 1 via `pdfjs-dist`).
2. Tracer un rectangle sur la figure (`Entrée` = enregistrer, `R` = reset, `+/-` = zoom, `←/→` = page, `1/2/3` = exercice, `a/b/c/0` = sous-figure).
3. Activer si besoin **تبييض الخلفية** pour les scans gris (2025).
4. Routage automatique : `2023–2026` → `public/bac/` (`bundled`) · `2013–2022` → `bac-packs-src/` (`pack`).
