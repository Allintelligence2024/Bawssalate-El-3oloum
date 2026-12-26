# Audit pré-build APK Android — Porte 3 (Capacitor / PWA)

**Date :** 2026-12-26  
**Mode :** Lecture seule stricte sur le dépôt (seul fichier écrit : `docs/audit-porte3-apk.md`).  
**Verdict :** **`NEEDS CONFIG FIX`**

---

## 1. Synthèse exécutive

La base Capacitor 8 + Android (SDK 36, minSdk 24, Java 21) est globalement propre, les icônes lanceur et le splash screen sont **personnalisés** (pas d'icône Capacitor par défaut), les chemins absolus (`/audio/...`, `/lecons/img/...`, `/bac/...`) sont compatibles avec l'origine racine `https://localhost` de Capacitor, et l'outillage local est prêt.

En revanche, **2 points P0** et **5 points P1** doivent être traités avant de produire un APK fiable à distribuer aux élèves (notamment la synchronisation `dist/` → `android/app/src/main/assets/public/`, l'email de support encore `TODO`, la désactivation du Service Worker en natif et le comportement du bouton Retour Android).

---

## 2. Points à corriger (`P0` / `P1` / `P2`)

### P0 — Bloquants avant build APK

| # | Emplacement | Constat | Action requise |
|---|---|---|---|
| P0-1 | `android/app/src/main/assets/public/` (absent) | Le dossier web synchronisé n'existe pas dans `android/app/src/main/assets/`. Lancer Gradle sans `cap sync` produirait un APK sans l'interface web actuelle (`dist/` = 29,85 Mo). | Exécuter `bun run build` puis `bunx cap sync android` avant Gradle. (Note : un ancien APK `Bousala-Al-Ouloum-v0.13.0-debug.apk` de 25,86 Mo daté du 22/12/2026 est présent à la racine.) |
| P0-2 | `src/config/support.ts:9-13` | `// TODO: remplacer par le vrai email avant déploiement` — `SUPPORT_EMAIL = 'support@bawssalate-el-3oloum.dz'` et `SUPPORT_WHATSAPP_OR_TG_URL = ''`. | Renseigner la vraie adresse email de support (et/ou le lien HTTPS WhatsApp/Telegram) et supprimer le `TODO`. |

### P1 — Risques fonctionnels Android / hors-ligne importants

| # | Emplacement | Constat | Action requise |
|---|---|---|---|
| P1-1 | `src/main.tsx:39`, `src/utils/pwa.ts:131` | `enregistrerServiceWorker()` est exécuté **même sous Capacitor natif** (aucun garde `!Capacitor.isNativePlatform()`). Dans la WebView Android (`https://localhost`), le SW peut conserver en cache un `index.html`/assets d'un ancien APK après une mise à jour (`adb install -r` ou store) et masquer les nouveaux fichiers embarqués. | Ne pas enregistrer le Service Worker lorsque `Capacitor.isNativePlatform()` est `true` (les assets sont déjà embarqués localement dans l'APK). |
| P1-2 | `src/components/SujetsOfficiels.tsx:143` | `useOverlayBackGuard(true, onFermer)` ferme **toute la vue `SujetsOfficiels`** au clic sur le bouton Retour Android, même quand l'élève est à l'intérieur d'un sujet (`sujetId !== null`). Les sous-feuilles (`GpsCopieSheet.tsx:35`, `CarnetPocheMethodo.tsx:74`, `XRayConsigneSheet.tsx:85`) sont elles correctement protégées en LIFO. | Intercepter le retour pour exécuter `setSujetId(null)` quand un sujet est ouvert, puis `onFermer()` uniquement depuis la liste des sujets. |
| P1-3 | `src/components/Methodologie.tsx:58-102` | `Methodologie` n'appelle pas `useOverlayBackGuard`. Quand l'élève ouvre l'écran `المنهجية` ou une de ses stations, le bouton Retour matériel ne revient pas à la station/l'onglet parent (seule la feuille `CarnetPocheMethodo` en interne a un garde). | Ajouter `useOverlayBackGuard` sur la station active (retour au hub `المنهجية`) et/ou pour revenir à l'onglet parent (`onFermer`). |
| P1-4 | `src/App.tsx` + `src/hooks/useOverlayBackGuard.ts:55` | Quand la pile d'overlays est vide, l'écouteur `backButton` de `@capacitor/app` est détaché. Sur un onglet secondaire (`masari`, `tadarobati`, `manhajia`, `ana`), le bouton Retour Android quitte directement l'application au lieu de revenir à l'accueil `principal` (et sur `principal`, quitte sans confirmation). | Ajouter un gestionnaire `backButton` racine dans `App.tsx` : retour à `principal` depuis un onglet secondaire ; sortie (`App.exitApp()`) ou double-appui sur `principal`. |
| P1-5 | `android/app/build.gradle:20-26`, `android/app/proguard-rules.pro:1-21` | `buildTypes.release` active `minifyEnabled true` et `shrinkResources true` sans `signingConfig` configuré, et `proguard-rules.pro` est entièrement commenté. | Configurer un `signingConfig` release (via variables d'environnement / `keystore.properties` hors Git) et tester un APK release signé sur téléphone physique pour vérifier qu'R8/ProGuard ne casse aucun plugin Capacitor. |

### P2 — Améliorations recommandées (non bloquantes)

| # | Emplacement | Constat | Action recommandée |
|---|---|---|---|
| P2-1 | `android/app/src/main/AndroidManifest.xml:13-19` | `manifest.webmanifest:11` demande `"orientation": "portrait"`, mais `<activity android:name=".MainActivity">` ne définit pas `android:screenOrientation="portrait"`. | Ajouter `android:screenOrientation="portrait"` si l'UI est prévue uniquement en portrait. |
| P2-2 | `android/app/src/main/res/values/ic_launcher_background.xml:3`, `mipmap-xxxhdpi/ic_launcher_foreground.png` | L'icône lanceur est bien personnalisée (boussole/radar SVT vert), mais l'arrière-plan adaptatif est `#FFFFFF` autour d'un carré vert arrondi — risque d'anneau blanc visible selon le masque du téléphone. | Utiliser la couleur verte de marque (`#225342` ou dégradé drawable) comme fond adaptatif pour un rendu plein cadre propre. |
| P2-3 | `index.html:15-17` | Chargement externe de Google Fonts (`Cairo`). En 100 % hors-ligne, la requête échoue silencieusement (repli police système arabe, aucun crash). | Optionnel : embarquer localement `Cairo` (woff2) si la fidélité typographique hors-ligne est souhaitée. |
| P2-4 | `package.json:8-22` | Aucun script npm/bun dédié au pipeline Android (`cap sync`, `gradlew`). | Optionnel : ajouter un script `android:sync` (`bun run build && bunx cap sync android`). |
| P2-5 | `android/local.properties` (absent) | Fonctionne via `ANDROID_HOME`, mais absent du dossier `android/`. | Aucune action obligatoire tant que `ANDROID_HOME` est défini dans le shell. |

---

## 3. Points vérifiés et conformes (`OK`)

- **`capacitor.config.ts:1-9`** : `appId: 'com.bousala.ouloum'`, `appName: 'بوصلة العلوم'`, `webDir: 'dist'`.
- **`android/app/build.gradle:4-11`** : `namespace = "com.bousala.ouloum"`, `applicationId "com.bousala.ouloum"`, `versionCode 4`, `versionName "0.13.0"`, `minSdkVersion 24`, `compileSdkVersion 36`, `targetSdkVersion 36` (depuis `android/variables.gradle:2-4`).
- **`android/app/src/main/res/values/strings.xml:3-4`** : `app_name` et `title_activity_main` = `بوصلة العلوم`.
- **`android/app/src/main/AndroidManifest.xml:5-43`** : `android:allowBackup="false"`, `android:supportsRtl="true"`, permission `SCHEDULE_EXACT_ALARM` explicitement supprimée (`tools:node="remove"`), seule `android.permission.INTERNET` conservée. Pas de `usesCleartextTraffic`.
- **Icônes & Splash screen** : `mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher*.png` et `drawable-{land,port}-*/splash.png` présents et personnalisés (identité SVT verte sur fond crème `#fffef8`).
- **`android/app/src/main/java/com/bousala/ouloum/MainActivity.java:10-13`** : `setMediaPlaybackRequiresUserGesture(false)` activé.
- **`vite.config.ts` & chemins absolus** : pas de `base` personnalisé (`import.meta.env.BASE_URL === '/'`). Les chemins `/audio/lecons/...`, `/audio/mourchid/...`, `/lecons/img/...` et `/bac/...` résolvent correctement vers la racine `https://localhost` de Capacitor. `dist/index.html:4` contient bien le build ID substitué (`80c20f56a83f99f139f7`), sans résidu `__KUNZ_BUILD_ID__`.
- **Volumétrie des ressources locales (`public/` → `dist/` = 29,85 Mo)** : `audio/` 14,26 Mo · `lecons/` 4,42 Mo · `bac/` 3,28 Mo · `mindmap/` 1,68 Mo · `assets/` 0,24 Mo · `icons/` 0,07 Mo.

---

## 4. Comportement actuel du bouton Retour Android

| Contexte | Comportement actuel | Statut |
|---|---|---|
| Modale / tiroir ouvert (`FocusShell`, `LecteurLecon`, `Mourchid`, `Recherche`, `ModalPassBac`, `PolitiqueConfidentialiteSheet`, `ModeExamenDemain`, `SalleExamen`, `GlossaireMoustakchif`, `ProtocoleRunner`, `FigureSujet` zoom, `Ana` sélecteur, `GpsCopieSheet`, `CarnetPocheMethodo`, `XRayConsigneSheet`, `DossierExerciceDrawer`) | Fermeture LIFO via `useOverlayBackGuard` (`@capacitor/app` `backButton`) | OK |
| Station `المنهجية` (`src/components/Methodologie.tsx`) | Aucun `useOverlayBackGuard` (seul `CarnetPocheMethodo` en a un) | **À corriger (P1-3)** |
| Sujet `مواضيع الباك` (`src/components/SujetsOfficiels.tsx:143`) | Ferme tout `SujetsOfficiels` au lieu de revenir à la liste des sujets (`setSujetId(null)`) | **À corriger (P1-2)** |
| Écran d'accueil / onglets sans modale (`src/App.tsx`) | Écouteur détaché → comportement Android par défaut (quitte l'application) | **À corriger (P1-4)** |

---

## 5. Outillage local vérifié

| Outil | Statut | Détail |
|---|---|---|
| Java (`java -version`) | OK | OpenJDK Temurin `21.0.12.1+1-LTS` |
| `JAVA_HOME` | OK | `C:\Users\pc\tools\jdk\jdk-21.0.12.1+1` |
| `ANDROID_HOME` / `ANDROID_SDK_ROOT` | OK | `C:\Users\pc\AppData\Local\Android\Sdk` |
| `android/gradlew` & `android/gradlew.bat` | OK | Présents (Gradle `8.14.3-all`) |
| `bunx cap --version` | OK | `8.6.3` |

---

## 6. Commandes exactes prêtes à lancer (PowerShell)

> À exécuter **après** correction des points `P0` / `P1` ci-dessus.

**APK Debug :**
```powershell
bun run build
bunx cap sync android
cd android
.\gradlew.bat assembleDebug
```
Sortie attendue : `android\app\build\outputs\apk\debug\app-debug.apk`

**APK Release (après ajout d'un `signingConfig` dans `android/app/build.gradle`) :**
```powershell
bun run build
bunx cap sync android
cd android
.\gradlew.bat assembleRelease
```
Sortie attendue : `android\app\build\outputs\apk\release\app-release.apk`
