// المرحلة 3 — غلاف كسول يعرض كبسولة أو كبسولات «صوت المُرشد» دون إدخال السجلّ في حزمة البدء.
// Lot E1-C : في وضع المنهجية (`modeMethodo`) نعرض قائمة صفوف مضغوطة (سطر واحد لكل كبسولة)
// مع زرّ `▶/⏸` ومدة ونصّ قابل للطيّ عند الطلب بدل تكديس بطاقات طويلة قبل مكتبة الدروس.

import { useEffect, useState } from 'react';
import { useAudioGlobalOptional } from '../context/AudioGlobalContext';
import type { PisteAudioMourchid } from '../data/audioMourchid';
import { chargerAudioMourchid, lireAudioMourchidCache } from '../utils/audioMourchidChargeur';
import { formatDureeAudio, urlAudioMourchid } from '../utils/audioUrl';
import LecteurAudioMourchid from './LecteurAudioMourchid';

interface Props {
  /** عرض كبسولة الوحدة الموافقة (u1..u11) */
  uniteId?: string;
  /** عرض كبسولات المنهجية الموافقة لفرع في المُرشد */
  brancheMourchid?: string;
  /** عرض كل كبسولات المنهجية (شاشة المُرشد الرئيسية) في صفوف مضغوطة */
  modeMethodo?: boolean;
  compact?: boolean;
  baseUrl?: string;
}

function filtrer(
  pistes: PisteAudioMourchid[],
  props: Pick<Props, 'uniteId' | 'brancheMourchid' | 'modeMethodo'>,
): PisteAudioMourchid[] {
  if (props.uniteId) {
    return pistes.filter((p) => p.unites.includes(props.uniteId!));
  }
  if (props.brancheMourchid) {
    return pistes.filter((p) => Boolean(p.branchesMourchid?.includes(props.brancheMourchid!)));
  }
  if (props.modeMethodo) {
    return pistes.filter((p) => p.categorie === 'methodo');
  }
  return [];
}

function IcoPlayRow() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
    </svg>
  );
}

function IcoPauseRow() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

export default function AudioMourchidBloc({
  uniteId,
  brancheMourchid,
  modeMethodo,
  compact = false,
  baseUrl,
}: Props) {
  const [pistes, setPistes] = useState<PisteAudioMourchid[] | null>(() => lireAudioMourchidCache());
  const [texteOuvertId, setTexteOuvertId] = useState<string | null>(null);
  const [inlineOuvertId, setInlineOuvertId] = useState<string | null>(null);
  const audioGlobal = useAudioGlobalOptional();

  useEffect(() => {
    if (pistes) return;
    let actif = true;
    void chargerAudioMourchid()
      .then((liste) => {
        if (actif) setPistes(liste);
      })
      .catch(() => {
        /* دون اتصال وقبل التنزيل: نُخفي الكتلة بهدوء دون كسر الشاشة */
      });
    return () => {
      actif = false;
    };
  }, [pistes]);

  if (!pistes) return null;
  const visibles = filtrer(pistes, { uniteId, brancheMourchid, modeMethodo });
  if (visibles.length === 0) return null;

  if (modeMethodo) {
    return (
      <ul className="space-y-2" aria-label="كبسولات البوصلة الصوتية في المنهجية">
        {visibles.map((piste) => {
          const url = urlAudioMourchid(piste.fichier, baseUrl);
          const estActiveGlobale = Boolean(audioGlobal && audioGlobal.piste?.id === piste.id);
          const enLecture = Boolean(
            estActiveGlobale &&
              audioGlobal &&
              (audioGlobal.enLecture || audioGlobal.enLectureVoix),
          );
          const texteVisible = texteOuvertId === piste.id;
          const inlineVisible = inlineOuvertId === piste.id;

          function basculer() {
            if (audioGlobal && url) {
              if (estActiveGlobale) {
                audioGlobal.basculerLecture();
              } else {
                audioGlobal.chargerEtLire({
                  id: piste.id,
                  url,
                  titreAr: piste.titreAr,
                  sousTitreAr: piste.sousTitreAr,
                  dureeEstimee: piste.dureeSecondes,
                  texteFallbackAr: piste.texteAr,
                });
              }
              return;
            }
            setInlineOuvertId((prev) => (prev === piste.id ? null : piste.id));
          }

          return (
            <li
              key={piste.id}
              data-testid={`mourchid-capsule-row-${piste.id}`}
              className={`rounded-xl border bg-paper px-3 py-2.5 transition-colors dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)] ${
                enLecture || inlineVisible
                  ? 'border-emerald-500/50 bg-sage-soft/25 dark:bg-[var(--studio-surface-muted)]'
                  : 'border-line'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={basculer}
                  aria-label={
                    enLecture
                      ? `إيقاف مؤقّت لكبسولة: ${piste.titreAr}`
                      : `تشغيل كبسولة: ${piste.titreAr}`
                  }
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--studio-emerald)] ${
                    enLecture ? 'bg-[var(--studio-cta-hover)]' : 'bg-[var(--studio-cta-bg)] hover:bg-[var(--studio-cta-hover)]'
                  }`}
                >
                  {enLecture ? <IcoPauseRow /> : <IcoPlayRow />}
                </button>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold leading-snug text-ink">
                    {piste.titreAr}
                  </p>
                </div>

                <span
                  dir="ltr"
                  className="shrink-0 rounded-full bg-[var(--studio-surface-muted)] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[var(--studio-ink-muted)]"
                >
                  {formatDureeAudio(piste.dureeSecondes)}
                </span>

                <button
                  type="button"
                  aria-expanded={texteVisible}
                  onClick={() => setTexteOuvertId(texteVisible ? null : piste.id)}
                  className="shrink-0 rounded-lg border border-line bg-bg px-2 py-1 text-[11px] font-bold text-emerald-700 transition-colors hover:border-emerald-500/50 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)] dark:text-emerald-300"
                >
                  {texteVisible ? 'إخفاء' : 'النصّ'}
                </button>
              </div>

              {texteVisible && (
                <p className="mt-2.5 border-t border-line/70 pt-2 text-xs leading-relaxed text-ink-soft dark:border-[var(--studio-border-strong)]">
                  {piste.texteAr}
                </p>
              )}

              {inlineVisible && !audioGlobal && (
                <div dir="rtl" className="mt-2.5">
                  <LecteurAudioMourchid piste={piste} compact baseUrl={baseUrl} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="space-y-3">
      {visibles.map((piste) => (
        <LecteurAudioMourchid key={piste.id} piste={piste} compact={compact} baseUrl={baseUrl} />
      ))}
    </div>
  );
}
