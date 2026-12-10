// src/components/BulleMoustakchif.tsx
// الفقاعة العائمة الدائمة لـ «المستكشف» (في الزاوية السفلية اليسرى في RTL فوق شريط التبويبات):
//   - تختفي كليًّا أثناء الجلسات والاختبارات والامتحانات (`enSessionActive`)
//   - تحترم «قاعدة الصوت الواحد»: الجسر البشري أو المعجم أو الدعوة الهادئة (لا تتزاحم أبدًا)
//   - النقر على زرّ «المستكشف» يفتح المعجم السقراطي السريع، ومنه جسر مباشر للمحادثة الكاملة.

import { Suspense } from 'react';
import type { DecisionRelais, InvitationMoustakchif } from '../utils/invitationMoustakchif';
import { lazyAvecReessai } from '../utils/lazyRetry';
import { IcoFermer } from './Icones';
import RelaisMoustakchif from './RelaisMoustakchif';

const GlossaireMoustakchif = lazyAvecReessai(() => import('./GlossaireMoustakchif'));

interface Props {
  enSessionActive: boolean;
  estAccueil: boolean;
  glossaireOuvert: boolean;
  onBasculerGlossaire: (ouvert: boolean) => void;
  invitation: InvitationMoustakchif | null;
  relais: DecisionRelais;
  onAccepterInvitation: (inv: InvitationMoustakchif) => void;
  onIgnorerInvitation: () => void;
  onRelaisTermine: () => void;
  onOuvrirLecon: (lessonId: string) => void;
}

export default function BulleMoustakchif({
  enSessionActive,
  estAccueil,
  glossaireOuvert,
  onBasculerGlossaire,
  invitation,
  relais,
  onAccepterInvitation,
  onIgnorerInvitation,
  onRelaisTermine,
  onOuvrirLecon,
}: Props) {
  if (enSessionActive || !glossaireOuvert) return null;

  // المساعد يبقى عند الطلب فقط (لا بطاقات منبثقة تلقائيًّا فوق المحتوى)
  void estAccueil;

  return (
    <div
      dir="rtl"
      className="sans-impression feedback-reveal fixed top-16 left-3 z-50 flex flex-col items-end gap-2 sm:left-6"
    >
      {relais && <RelaisMoustakchif relais={relais} onTermine={onRelaisTermine} />}
      {!relais && invitation && (
        <div
          role="region"
          aria-label="دعوة هادئة من المساعد"
          className="carte w-[min(370px,calc(100vw-2rem))] border-forest/35 bg-sage-soft/80 p-3 shadow-lg"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-extrabold text-forest">{invitation.titreAr}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{invitation.messageAr}</p>
            </div>
            <button
              type="button"
              onClick={onIgnorerInvitation}
              aria-label="تأجيل الدعوة لاحقًا"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-mute hover:bg-paper hover:text-ink"
            >
              <span className="block h-3.5 w-3.5">
                <IcoFermer />
              </span>
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAccepterInvitation(invitation)}
              className="btn btn-primary min-h-[34px] flex-1 py-1 text-xs"
            >
              {invitation.ctaAr}
            </button>
            <button
              type="button"
              onClick={onIgnorerInvitation}
              className="btn btn-ghost min-h-[34px] px-2.5 py-1 text-[11px]"
            >
              لاحقًا
            </button>
          </div>
        </div>
      )}

      <Suspense
        fallback={
          <div className="carte w-64 bg-paper p-3 text-center text-xs font-bold text-mute shadow-lg">
            جارٍ فتح القاموس السريع…
          </div>
        }
      >
        <GlossaireMoustakchif
          onFermer={() => onBasculerGlossaire(false)}
          onOuvrirLecon={onOuvrirLecon}
        />
      </Suspense>
    </div>
  );
}
