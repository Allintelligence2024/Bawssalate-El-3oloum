/// <reference types="vite/client" />

declare const __APP_VERSION__: string;
declare const __PROGRESS_RANK_VIDEOS__: Record<string, { mp4?: string; webm?: string }>;
declare const __UNIT_3D_ICONS__: Record<string, string>;

interface ImportMetaEnv {
  /** Base optionnelle des illustrations (Cloudflare R2) ; repli local sinon. */
  readonly VITE_ILLUSTRATIONS_BASE_URL?: string;
  /** Secret privé HMAC-SHA256 pour signer/vérifier les licences Pass Bac (ne jamais commiter). */
  readonly VITE_PASS_BAC_SECRET?: string;
}
