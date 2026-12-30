# Correctifs à appliquer sur `master` (débloquent le build Vercel)

## Pourquoi ce dossier

Le déploiement Vercel de `master` (d615ca6) échoue depuis le 26/12 :
- avant le 30/12 : `BUILD_FAILED — Resource provisioning failed` (intégration Supabase en erreur) → **corrigé côté Vercel par @Allintelligence2024**, `integrations.status` est maintenant `ready`.
- maintenant : `Command "bun install --frozen-lockfile" exited with 1` car `master` déclare `pdfjs-dist ^6.5.438` dans `package.json` (commit `20f1cd9`) sans l'avoir ajouté à `bun.lock`.

La session en cours est sur la branche `arena/b09e8d5d-bawssalate-el-3oloum` (issue de `main`), qui n'a **aucun ancêtre commun** avec `master` → impossible de fusionner ou ouvrir une PR vers `master` depuis cette session (GitHub : « no history in common with master »), et il est interdit de pousser directement sur `master` depuis cette branche.

Ces deux patchs s'appliquent proprement sur `master` (testé sur l'arbre exact de `d615ca6`).

## Application (sur un clone local, branche `master`)

```bash
git checkout master
git pull origin master

git am plans/patches-pour-master/0001-fix-supabase-round-avg-double-1-invalide-en-Postgres.patch
git am plans/patches-pour-master/0002-chore-deps-sync-bun.lock-ajouter-pdfjs-dist-6.5.438-.patch

git push origin master
```

(ou bien `git apply` des deux fichiers si vous préférez un seul commit.)

## Contenu des patchs

1. **0001 — `supabase/migrations/20261219_beta_telemetry.sql`** : `round(double precision, integer)` n'existe pas en PostgreSQL → `round((avg(...))::numeric, 1)` dans la vue `v_beta_station_friction`. Sans ça le fichier échoue sur toute base vierge (`ERROR 42883`). La base Supabase de production a déjà été migrée avec ce correctif.
2. **0002 — `bun.lock`** : régénéré avec `bun install --lockfile-only` (bun 1.5.0) sur l'arbre de `master@d615ca6`. Diff purement additif : +13 entrées (`pdfjs-dist@6.5.438` et les binaires optionnels `@napi-rs/canvas*`), 0 suppression, 0 changement de version.

## Validation faite dans cette session

Sur l'arbre exact de `master@d615ca6` + ce `bun.lock` :
- `bun install --frozen-lockfile` → exit 0 (313 paquets)
- `bun run build` → exit 0 (`tsc -b` + `vite build`, 1.67 s)

## Après application sur `master`

1. Vercel → Settings → Git → **Production Branch** : `main` → `master`
2. Redéployer `master` (le build doit passer)
3. GitHub → Settings → Branches → **Default branch** : `main` → `master`
