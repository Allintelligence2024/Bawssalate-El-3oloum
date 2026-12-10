// إعدادات المسار في «أنا» — الهدف (P2.2)، المراجعة المكثّفة (P2.3)، حجم الخط (P3.3).
// لا نسب مئوية، لا مقارنة بالآخرين، لا «بلا حدود»: كل خيار يقول بالضبط ما يغيّره.

import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { Etat, Objectif, TailleTexte } from '../types';
import {
  FILIERES_BAC,
  chargerFiliereBac,
  sauvegarderFiliereBac,
  type FiliereBac,
} from '../data/methodologie/kitfiVague1';
import {
  QUOTA_PAR_OBJECTIF,
  QUOTA_INTENSIF,
  SEUIL_INTENSIF_JOURS,
  joursAvantBac,
  modeIntensifActif,
  objectifDe,
  phaseIntensive,
} from '../utils/moteur';
import { nb } from '../utils/dates';
import { BdiLtr } from './BdiLtr';

interface Props {
  etat: Etat;
  onObjectif: (o: Objectif) => void;
  onModeIntensif: (m: 'auto' | 'on' | 'off') => void;
  onTailleTexte: (t: TailleTexte) => void;
  theme?: 'light' | 'dark';
  onChangerTheme?: (t: 'light' | 'dark') => void;
}

const OBJECTIFS: ReadonlyArray<{ valeur: Objectif; titre: string }> = [
  { valeur: 10, titre: 'أنجح بهدوء' },
  { valeur: 14, titre: 'علامة جيّدة' },
  { valeur: 18, titre: 'امتياز' },
];

function descQuota(o: Objectif): string {
  const q = QUOTA_PAR_OBJECTIF[o];
  const seances = q.seances === 1 ? 'حصّة واحدة في اليوم' : `${nb(q.seances)} حصص في اليوم`;
  const bonus = q.bonus ? ' + إضافية اختيارية' : '';
  return `${seances}${bonus} · ${nb(q.kafaaSemaine)} مراجعات كفاءة في الأسبوع`;
}

const PHASES: Record<'J60' | 'J30' | 'J7', string> = {
  J60: 'المرحلة الأولى: الدروس التي تتكرّر في البكالوريا فقط',
  J30: 'المرحلة الثانية: تُضاف الدروس المنتظمة',
  J7: 'الأسبوع الأخير: استرجاع ومواضيع — لا جديد يُفرض',
};

export default function ReglagesParcours({
  etat,
  onObjectif,
  onModeIntensif,
  onTailleTexte,
  theme = 'light',
  onChangerTheme,
}: Props) {
  const [filiere, setFiliere] = useState<FiliereBac>(() => chargerFiliereBac());
  const objectif = objectifDe(etat);
  const choixIntensif = etat.modeIntensif ?? 'auto';
  const actif = modeIntensifActif(etat);
  const phase = phaseIntensive(etat);
  const jours = joursAvantBac(etat);
  const taille: TailleTexte = etat.tailleTexte ?? 'm';

  function changerFiliere(f: FiliereBac) {
    setFiliere(f);
    sauvegarderFiliereBac(f);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('filiere-bac-maj', { detail: f }));
    }
  }

  return (
    <>
      {/* الشعبة */}
      <section data-testid="settings-filiere-card" className="card mt-5 p-5">
        <p className="eyebrow">الشعبة في البكالوريا</p>
        <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="اختيار الشعبة">
          {(['se', 'math'] as FiliereBac[]).map((f) => {
            const sel = filiere === f;
            return (
              <button
                key={f}
                type="button"
                data-testid={`btn-filiere-${f}`}
                onClick={() => changerFiliere(f)}
                aria-pressed={sel}
                className={`min-h-[46px] rounded-2xl border px-3 py-2.5 text-center text-xs font-extrabold transition-colors ${
                  sel
                    ? 'border-forest bg-forest text-paper'
                    : 'border-line bg-paper text-ink hover:border-forest'
                }`}
              >
                {FILIERES_BAC[f].label}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs font-bold text-forest-deep">
          {FILIERES_BAC[filiere].dureeTotale} · معامل {nb(FILIERES_BAC[filiere].coefficient)}
        </p>
      </section>

      {/* الهدف */}
      <section className="card mt-5 p-5">
        <p className="eyebrow">هدفي في البكالوريا</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {OBJECTIFS.map((o) => {
            const sel = o.valeur === objectif;
            return (
              <button
                key={o.valeur}
                type="button"
                onClick={() => onObjectif(o.valeur)}
                aria-pressed={sel}
                className={`rounded-2xl border p-3 text-center transition-colors ${
                  sel ? 'border-forest bg-forest text-paper' : 'border-line bg-paper text-ink hover:border-forest'
                }`}
              >
                <span className="font-naskh block text-xl font-black tnum">
                  <BdiLtr>{nb(o.valeur)}+</BdiLtr>
                </span>
                <span className={`mt-0.5 block text-[11px] font-bold ${sel ? 'text-paper/90' : 'text-mute'}`}>
                  {o.titre}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs font-bold text-forest-deep">{descQuota(objectif)}</p>
      </section>

      {/* المراجعة المكثّفة */}
      <section className="card mt-5 p-5">
        <p className="eyebrow">المراجعة المكثّفة قبل الامتحان</p>
        <p className="mt-1.5 text-xs text-mute">
          تُفتح وحدات الأولوية وتُرفع الحصص إلى {nb(QUOTA_INTENSIF.seances)} يوميًا عند أقل من {nb(SEUIL_INTENSIF_JOURS)} يومًا من الباك.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              ['auto', 'تلقائي'],
              ['on', 'مفعّل الآن'],
              ['off', 'متوقّف'],
            ] as const
          ).map(([v, t]) => {
            const sel = v === choixIntensif;
            return (
              <button
                key={v}
                type="button"
                onClick={() => onModeIntensif(v)}
                aria-pressed={sel}
                className={`rounded-2xl border px-2 py-2.5 text-xs font-bold transition-colors ${
                  sel ? 'border-forest bg-forest text-paper' : 'border-line bg-paper text-ink hover:border-forest'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs font-bold text-forest-deep">
          {actif && phase
            ? `فعّالة الآن — ${PHASES[phase]}${jours !== null ? ` · ${nb(jours)} يومًا على الامتحان` : ''}`
            : choixIntensif === 'off'
              ? 'متوقّفة باختيارك.'
              : jours === null
                ? 'أدخل تاريخ امتحانك أعلاه لتُفعَّل تلقائيًّا في وقتها.'
                : `غير فعّالة بعد — تُفعَّل تلقائيًّا بعد ${nb(Math.max(0, jours - SEUIL_INTENSIF_JOURS))} يومًا.`}
        </p>
      </section>

      {/* المظهر: الوضع النهاري والليلي */}
      {onChangerTheme && (
        <section data-testid="settings-theme-card" className="card mt-5 p-5">
          <p className="eyebrow">المظهر</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(
              [
                ['light', 'الوضع النهاري', Sun],
                ['dark', 'الوضع الليلي', Moon],
              ] as const
            ).map(([val, label, Icone]) => {
              const sel = theme === val;
              return (
                <button
                  key={val}
                  type="button"
                  data-testid={`btn-theme-${val}`}
                  onClick={() => onChangerTheme(val)}
                  aria-pressed={sel}
                  className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-extrabold transition-colors ${
                    sel
                      ? 'border-forest bg-forest text-paper'
                      : 'border-line bg-paper text-ink hover:border-forest'
                  }`}
                >
                  <Icone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* حجم الخط */}
      <section className="card mt-5 p-5">
        <p className="eyebrow">حجم الخط</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              ['s', 'صغير', 'text-sm'],
              ['m', 'متوسّط', 'text-base'],
              ['l', 'كبير', 'text-lg'],
            ] as const
          ).map(([v, t, cls]) => {
            const sel = v === taille;
            return (
              <button
                key={v}
                type="button"
                onClick={() => onTailleTexte(v)}
                aria-pressed={sel}
                className={`rounded-2xl border px-2 py-2.5 font-bold transition-colors ${cls} ${
                  sel ? 'border-forest bg-forest text-paper' : 'border-line bg-paper text-ink hover:border-forest'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
