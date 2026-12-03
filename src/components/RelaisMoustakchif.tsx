// src/components/RelaisMoustakchif.tsx
// الجسر البشري — المحاولة الرابعة:
// بطاقة هادئة وصادقة تظهر فقط عندما تتقاعد التوصيات التلقائية،
// تحفظ اسم الشخص القريب محليًّا فقط مع إفصاح صريح بالخصوصية وإمكانية المحو النهائي.

import { useState } from 'react';
import type { DecisionRelais } from '../utils/invitationMoustakchif';
import {
  NOTICE_CONFIDENTIALITE_RELAIS_AR,
  effacerRelaisDefinitivement,
  enregistrerNomRelais,
  refuserRelais,
  repondreSuiviRelais,
} from '../utils/relaisMoustakchif';
import { IcoFermer } from './Icones';

interface Props {
  relais: NonNullable<DecisionRelais>;
  onTermine: () => void;
}

export default function RelaisMoustakchif({ relais, onTermine }: Props) {
  const [prenom, setPrenom] = useState('');
  const [confirmationAr, setConfirmationAr] = useState<string | null>(null);

  if (confirmationAr) {
    return (
      <div
        dir="rtl"
        role="status"
        className="carte w-[min(320px,calc(100vw-2rem))] border-forest/30 bg-paper p-4 shadow-xl"
      >
        <p className="text-xs font-bold leading-relaxed text-ink">{confirmationAr}</p>
        <button
          type="button"
          onClick={onTermine}
          className="btn btn-secondary mt-3 min-h-[38px] w-full py-1.5 text-xs"
        >
          حسناً
        </button>
      </div>
    );
  }

  if (relais.type === 'suivi') {
    return (
      <div
        dir="rtl"
        role="dialog"
        aria-label="متابعة الجسر البشري"
        className="carte w-[min(330px,calc(100vw-2rem))] border-forest/35 bg-paper p-4 shadow-xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <img src="/mascotte.webp" alt="المستكشف" className="h-9 w-9 shrink-0 object-contain" />
            <div>
              <p className="text-[11px] font-extrabold text-forest">اطمئنان هادئ</p>
              <h3 className="font-naskh text-sm font-black text-ink">
                هل تحدّثت إلى {relais.prenomProche}؟
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              repondreSuiviRelais(false);
              onTermine();
            }}
            aria-label="إغلاق"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-mute hover:bg-bg hover:text-ink"
          >
            <span className="block h-4 w-4">
              <IcoFermer />
            </span>
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-ink-soft">
          لا يوجد أي تقييم هنا — مجرّد سؤال إنساني، وإن لم يتسنَّ لك ذلك بعدُ فلا بأس إطلاقًا.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              repondreSuiviRelais(true);
              setConfirmationAr('يسعدني ذلك! مشاركة الصعوبة مع شخص قريب تُخفّف نصف العبء.');
            }}
            className="btn btn-primary min-h-[38px] py-1.5 text-xs"
          >
            نعم، تحدّثنا
          </button>
          <button
            type="button"
            onClick={() => {
              repondreSuiviRelais(false);
              setConfirmationAr('لا بأس إطلاقًا؛ خذ وقتك، وأنا هنا متى احتجت خطوة صغيرة.');
            }}
            className="btn btn-secondary min-h-[38px] py-1.5 text-xs"
          >
            ليس بعد
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            effacerRelaisDefinitivement();
            onTermine();
          }}
          className="mt-2.5 w-full text-center text-[11px] font-bold text-mute underline hover:text-clay"
        >
          امحُ هذا الاسم نهائيًّا من جهازي
        </button>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-label="جسر بشري من المستكشف"
      className="carte w-[min(340px,calc(100vw-2rem))] border-forest/35 bg-paper p-4 shadow-xl"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <img src="/mascotte.webp" alt="المستكشف" className="h-9 w-9 shrink-0 object-contain" />
          <div>
            <p className="text-[11px] font-extrabold text-forest">وقفة صادقة من المستكشف</p>
            <h3 className="font-naskh text-sm font-black text-ink">
              أحيانًا يكون الحديث مع إنسان أفضل من أي تطبيق
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            refuserRelais();
            onTermine();
          }}
          aria-label="إغلاق"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-mute hover:bg-bg hover:text-ink"
        >
          <span className="block h-4 w-4">
            <IcoFermer />
          </span>
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-ink-soft">
        يبدو أن العودة للمراجعة ثقيلة هذه الأيام. هل هناك شخص قريب (أستاذ، زميل، أو فرد من العائلة)
        يمكنك أن تطلب منه مراجعة فكرة واحدة معًا؟
      </p>

      <form
        className="mt-3 space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!prenom.trim()) return;
          enregistrerNomRelais(prenom.trim());
          setConfirmationAr(
            `حفظت الاسم محليًّا فقط. سأسألك بهدوء غدًا إن أُتيحت لك فرصة التحدّث إلى ${prenom.trim()}.`,
          );
        }}
      >
        <input
          type="text"
          value={prenom}
          onChange={(e) => setPrenom(e.target.value)}
          placeholder="اكتب اسمه أو صفته (مثال: أستاذ العلوم، أخي…)"
          className="field py-2 text-xs"
          maxLength={40}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!prenom.trim()}
            className="btn btn-primary min-h-[38px] flex-1 py-1.5 text-xs"
          >
            احفظ محليًّا
          </button>
          <button
            type="button"
            onClick={() => {
              refuserRelais();
              onTermine();
            }}
            className="btn btn-ghost min-h-[38px] px-3 py-1.5 text-xs"
          >
            ليس الآن
          </button>
        </div>
      </form>

      <p className="mt-2.5 rounded-xl bg-bg px-2.5 py-2 text-[10.5px] leading-relaxed text-mute">
        {NOTICE_CONFIDENTIALITE_RELAIS_AR}
      </p>
    </div>
  );
}
