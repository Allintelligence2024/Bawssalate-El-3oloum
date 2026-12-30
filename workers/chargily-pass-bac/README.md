# Cloudflare Worker — Chargily Pay v2 ↔ Pass Bac

Worker autonome pour vendre **Pass Bac (500 دج)** via **البطاقة الذهبية (Edahabia)** en mode `test` ou `live`, avec **CIB** masqué derrière `CIB_ENABLED = "false"`.

Il réutilise **strictement** le même algorithme cryptographique (`src/utils/passBacCrypto.ts`) que le validateur hors-ligne de l’application (codes 16 caractères Crockford Base32 liés au `رمز الدعم` de l’élève, expiration 1er juillet 2027).

## Routes
- `POST /api/checkout` — crée une session Chargily v2 (`{ deviceRef, method? }`) → `{ checkoutUrl, checkoutId }`. Force `edahabia` tant que `CIB_ENABLED !== "true"`.
- `GET /pay?ref=DEVICE_REF` — lien direct parent depuis WhatsApp (`302` vers Chargily Edahabia 500 دج).
- `GET /success?checkout_id=...` — vérifie le paiement côté serveur, génère (ou récupère depuis KV) le code 16 caractères, affiche la page de reçu arabe RTL (`نسخ الرمز`, `فتح التطبيق وتفعيل فوري` vers `${APP_WEB_URL}/?passCode=...`, partage WhatsApp).
- `GET /cancel` — page arabe RTL si paiement annulé.
- `POST /api/webhook` — vérifie la signature HMAC-SHA256 Chargily (`signature`) et persiste la commande de façon idempotente dans KV `PASS_BAC_ORDERS`.

## Déploiement Cloudflare
```bash
cd workers/chargily-pass-bac

# 1. Créer le namespace KV (copier les IDs dans wrangler.toml)
bunx wrangler kv namespace create PASS_BAC_ORDERS
bunx wrangler kv namespace create PASS_BAC_ORDERS --preview

# 2. Configurer les secrets (JAMAIS dans le code ni côté frontend)
bunx wrangler secret put CHARGILY_SECRET_KEY
bunx wrangler secret put PASS_BAC_SECRET   # EXACTEMENT le même secret que l'app Web/APK !

# 3. Déployer
bunx wrangler deploy
```

## Variables frontend à configurer ensuite
- `VITE_CHARGILY_CHECKOUT_URL=https://<votre-worker>.workers.dev/api/checkout`
- `VITE_CHARGILY_CIB_ENABLED=false` *(passer à `true` le jour où CIB sera activé côté Chargily)*
