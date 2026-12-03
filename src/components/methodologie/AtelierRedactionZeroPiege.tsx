// الفكرة B (المرحلة 3): «محرّر الجملة الوزارية بلا فخاخ»
// التلميذ يُصلح مسوّدة تحتوي فخّ بكالوريا حقيقيًا بيده (أو بمساعدة أزرار الإصلاح السريعة)،
// مع 4 مؤشّرات فحص صامتة تتحوّل تلقائيًا إلى ✓ ورادار المستكشف الصامت.

import { useEffect, useMemo, useRef, useState } from 'react';
import CompagnonMoustakchif from './CompagnonMoustakchif';
import {
  CAS_REDACTION_ZERO_PIEGE,
  evaluerRedactionZeroPiege,
} from '../../data/methodologie/redactionZeroPiege';
import type {
  EtatMoustakchif,
  IdeeBacSauvee,
  ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonJuste } from '../../utils/son';

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onSauverIdee?: (idee: Omit<IdeeBacSauvee, 'creeLe'>) => void;
  modeMoustakchif: ModeMoustakchif;
  onChangerModeMoustakchif: (m: ModeMoustakchif) => void;
  onEtapeSuivante?: () => void;
}

const LTR_FLEX = { direction: 'ltr' } as const;

export default function AtelierRedactionZeroPiege({
  reussis,
  onReussi,
  onSauverIdee,
  modeMoustakchif,
  onChangerModeMoustakchif,
  onEtapeSuivante,
}: Props) {
  const [idx, setIdx] = useState(0);
  const cas = CAS_REDACTION_ZERO_PIEGE[idx];
  const [texte, setTexte] = useState<string>(cas.brouillonPiegeInitial);
  const [afficherModele, setAfficherModele] = useState(false);
  const valideDejaNotifie = useRef<Record<string, boolean>>({});

  const evalRes = useMemo(() => evaluerRedactionZeroPiege(cas, texte), [cas, texte]);
  const dejaReussi = reussis.includes(cas.id);

  // عند بلوغ 4/4 بلا أي فخّ: تثبيت الإنجاز وحفظ القاعدة تلقائيًا في بنك الأفكار
  useEffect(() => {
    if (evalRes.estValide20 && !valideDejaNotifie.current[cas.id]) {
      valideDejaNotifie.current[cas.id] = true;
      sonJuste();
      onReussi(cas.id);
      onSauverIdee?.(cas.ideeVault);
    }
  }, [evalRes.estValide20, cas, onReussi, onSauverIdee]);

  function changerCas(nouvelIndex: number) {
    sonClic();
    const cible = CAS_REDACTION_ZERO_PIEGE[nouvelIndex];
    setIdx(nouvelIndex);
    setTexte(cible.brouillonPiegeInitial);
    setAfficherModele(false);
  }

  function insererJeton(morceau: string) {
    sonClic();
    setTexte((prev) => {
      // إذا كان التلميذ ما زال على المسوّدة المليئة بالفخّ ولم يبدأ بتنظيفها، نفتح له صفحة نظيفة بالزر الأول
      if (prev.trim() === cas.brouillonPiegeInitial.trim()) {
        return morceau.trimStart();
      }
      const propre = prev.trimEnd();
      if (!propre) return morceau.trimStart();
      if (propre.includes(morceau.trim())) return prev;
      return `${propre} ${morceau.trimStart()}`;
    });
  }

  function effacerPourRecrire() {
    sonClic();
    setTexte('');
  }

  function restaurerBrouillonPiege() {
    sonClic();
    setTexte(cas.brouillonPiegeInitial);
  }

  // اشتقاق حالة المستكشف الصامتة بدقة
  const etatGuide: EtatMoustakchif = evalRes.estValide20
    ? 'approved'
    : evalRes.alertes.length > 0
      ? 'trap'
      : evalRes.scoreSur4 >= 2
        ? 'check'
        : 'focus';

  return (
    <section
      className="space-y-4"
      aria-label="محرّر الجملة الوزارية بلا فخاخ"
      data-testid="atelier-redaction-zero-piege"
    >
      {/* ترويسة الورشة + مبدّل الـ 4 تمارين تحرير */}
      <div className="carte border-forest/25 bg-sage-soft/25 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold text-mute">
              <span>الخطوة 3 · محرّر الجملة الوزارية</span>
              <span aria-hidden="true"> · </span>
              <span>رادار حيّ لفخاخ الأساتذة الـ 5</span>
            </p>
            <h2 className="font-naskh mt-0.5 text-base font-extrabold text-ink sm:text-lg">
              أصلِح المسوّدة الفخّ بيدك حتى تضيء المؤشّرات الأربعة (20/20)
            </h2>
          </div>

          <div className="shrink-0 text-xs font-extrabold text-forest">
            متقَن:{' '}
            <span dir="ltr" style={LTR_FLEX} className="tnum inline-flex items-center gap-1">
              <span>{nb(reussis.length)}</span>
              <span>/</span>
              <span>{nb(CAS_REDACTION_ZERO_PIEGE.length)}</span>
            </span>
          </div>
        </div>

        <div
          className="mt-2.5 flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="حالات التحرير بلا فخاخ"
        >
          {CAS_REDACTION_ZERO_PIEGE.map((item, i) => {
            const actif = i === idx;
            const fait = reussis.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => changerCas(i)}
                className={`min-h-[38px] rounded-xl border px-3 text-xs font-extrabold transition whitespace-nowrap ${
                  actif
                    ? 'border-forest bg-forest text-on-primary shadow-sm'
                    : fait
                      ? 'border-forest/40 bg-sage-soft text-forest'
                      : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-ink'
                }`}
              >
                {fait ? '✓ ' : ''}
                {item.titreCourt}
              </button>
            );
          })}
        </div>
      </div>

      {/* مرافق المستكشف الصامت المرتبط حيًّا بالكتابة */}
      <CompagnonMoustakchif
        etat={etatGuide}
        message={evalRes.conseilPrincipal}
        source={cas.sourceProf}
        indice={`انقر على أزرار الإصلاح السريعة أسفل المحرّر لبناء جملة نظيفة خطوة بخطوة، أو احذف الكلمات الممنوعة بيدك.`}
        mode={modeMoustakchif}
        onChangerMode={onChangerModeMoustakchif}
        compact
        testId="moustakchif-redaction"
      />

      {/* مساحة التحرير */}
      <article className="carte space-y-4 p-4 sm:p-5">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-mute">
            {cas.unite} · {cas.sourceProf}
          </p>
          <p className="text-sm font-extrabold text-ink">{cas.consigne}</p>
          <div className="mt-2 rounded-xl border border-line bg-bg/80 px-3.5 py-2.5 text-xs font-bold leading-relaxed text-ink">
            <span className="text-forest">معطيات الوثيقة: </span>
            {cas.donneesCle}
          </div>
        </div>

        {/* 4 مؤشّرات فحص صامتة حيّة */}
        <ul
          className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
          aria-label="مؤشرات جودة الصياغة الحيّة"
          data-testid="criteres-silencieux-redaction"
        >
          {evalRes.criteres.map((c) => (
            <li
              key={c.id}
              data-ok={c.ok ? 'true' : 'false'}
              className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                c.ok
                  ? 'border-forest/40 bg-sage-soft/70 text-forest'
                  : 'border-line bg-bg/60 text-mute'
              }`}
            >
              {c.ok ? '✓ ' : '○ '}
              {c.label}
            </li>
          ))}
        </ul>

        {/* صندوق التحرير */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="editeur-zero-piege" className="text-xs font-extrabold text-ink">
              مسوّدة إجابتك (حرّر مباشرة أو اضغط أزرار الإصلاح):
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={effacerPourRecrire}
                className="min-h-[32px] rounded-lg border border-line bg-paper px-2.5 text-[11px] font-bold text-ink-soft transition hover:border-forest hover:text-ink"
              >
                مسح للبدء من الصفر
              </button>
              <button
                type="button"
                onClick={restaurerBrouillonPiege}
                className="min-h-[32px] rounded-lg border border-line bg-paper px-2.5 text-[11px] font-bold text-ink-soft transition hover:border-forest hover:text-ink"
              >
                إرجاع المسوّدة الفخّ
              </button>
            </div>
          </div>

          <textarea
            id="editeur-zero-piege"
            data-testid="textarea-zero-piege"
            rows={4}
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="اكتب إجابتك الوزارية الدقيقة هنا..."
            className={`w-full rounded-2xl border bg-paper p-3.5 text-sm font-semibold leading-relaxed text-ink transition focus:outline-none ${
              evalRes.estValide20
                ? 'border-forest bg-sage-soft/20'
                : evalRes.alertes.length > 0
                  ? 'border-clay/60'
                  : 'border-line focus:border-forest'
            }`}
          />
        </div>

        {/* إنذارات الفخاخ المرصودة حيًّا */}
        {evalRes.alertes.length > 0 && (
          <div
            role="alert"
            data-testid="alertes-redaction-live"
            className="space-y-1.5 rounded-xl border border-clay/40 bg-clay/5 p-3 text-xs"
          >
            {evalRes.alertes.map((a) => (
              <p key={a.id} className="leading-relaxed text-ink">
                <strong className="font-black text-clay">! {a.titre} ({a.sourceProf}): </strong>
                {a.explication}{' '}
                <span className="font-extrabold text-forest">{a.correction}</span>
              </p>
            ))}
          </div>
        )}

        {/* أزرار الإصلاح الذكية (1-tap) */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-extrabold text-mute">
            لبِنات إصلاح سريعة (اضغط لبناء الصياغة النظيفة بالتسلسل):
          </p>
          <div className="flex flex-wrap gap-2">
            {cas.jetonsAide.map((j) => (
              <button
                key={j.id}
                type="button"
                data-testid={`jeton-${j.id}`}
                onClick={() => insererJeton(j.texteAInserer)}
                className="min-h-[38px] rounded-xl border border-forest/30 bg-sage-soft/45 px-3 py-1.5 text-xs font-extrabold text-forest transition hover:bg-sage-soft"
              >
                + {j.label}
              </button>
            ))}
          </div>
        </div>

        {/* كشف النموذج الوزاري أو الانتقال للحالة التالية */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <button
            type="button"
            onClick={() => {
              sonClic();
              setAfficherModele((v) => !v);
            }}
            className="min-h-[40px] rounded-xl border border-line bg-paper px-3.5 text-xs font-extrabold text-ink transition hover:border-forest"
          >
            {afficherModele ? 'إخفاء الصياغة الوزارية' : 'مقارنة بالصياغة الوزارية 20/20'}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {idx < CAS_REDACTION_ZERO_PIEGE.length - 1 ? (
              <button
                type="button"
                onClick={() => changerCas(idx + 1)}
                className="btn btn-primary min-h-[40px] px-4 text-xs font-extrabold"
              >
                الحالة التالية ←
              </button>
            ) : (
              onEtapeSuivante && (
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    onEtapeSuivante();
                  }}
                  className="btn btn-primary min-h-[40px] px-4 text-xs font-extrabold"
                >
                  انتقل إلى الخطوة 4 ←
                </button>
              )
            )}
          </div>
        </div>

        {(afficherModele || evalRes.estValide20 || dejaReussi) && (
          <div
            className="rounded-2xl border border-forest/30 bg-sage-soft/35 p-4 text-xs leading-relaxed"
            data-testid="modele-ministeriel-rzp"
          >
            <p className="font-black text-forest">
              {evalRes.estValide20
                ? '✓ ممتاز 4/4! حُفظت هذه القاعدة في «بنك أفكاري للباك» · قارن بنموذج الوزارة:'
                : 'نموذج الصياغة الوزارية المضمونة (20/20):'}
            </p>
            <p className="mt-1.5 font-semibold text-ink">{cas.modeleMinisteriel}</p>
          </div>
        )}
      </article>
    </section>
  );
}
