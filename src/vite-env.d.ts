/// <reference types="vite/client" />

declare const __APP_VERSION__: string;
declare const __PROGRESS_RANK_VIDEOS__: Record<string, { mp4?: string; webm?: string }>;

interface ImportMetaEnv {
  /** Base optionnelle des illustrations (Cloudflare R2) ; repli local sinon. */
  readonly VITE_ILLUSTRATIONS_BASE_URL?: string;
}
