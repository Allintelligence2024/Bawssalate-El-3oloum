// الفكرة A (المرحلة 2): «رادار الوثيقة في 15 ثانية»
// تدريب سريع من 3 نقرات بقيادة المستكشف: ① انقر الشاهد على الوثيقة ← ② اقفل قاموس نوع الوثيقة (فخّ الأعمدة≠المنحنى) ← ③ كاشف «فقط/جزئيًا».
// يحفظ القاعدة المكرّرة تلقائيًا في «بنك أفكاري للباك» فور إتمام الوثيقة.

import { useState } from 'react';
import CompagnonMoustakchif from './CompagnonMoustakchif';
import {
  CAS_RADAR_DOCUMENTS,
  estCasRadarComplet,
  verifierChoixPortee,
  verifierChoixVocab,
  verifierTapTemoin,
  type CasRadarDocument,
} from '../../data/methodologie/radarDocument';
import type {
  EtatMoustakchif,
  IdeeBacSauvee,
  ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onSauverIdee?: (idee: Omit<IdeeBacSauvee, 'creeLe'>) => void;
  modeMoustakchif: ModeMoustakchif;
  onChangerModeMoustakchif: (m: ModeMoustakchif) => void;
  onEtapeSuivante?: () => void;
}

const LTR_FLEX = { direction: 'ltr' } as const;

export default function AtelierRadarDocument({
  reussis,
  onReussi,
  onSauverIdee,
  modeMoustakchif,
  onChangerModeMoustakchif,
  onEtapeSuivante,
}: Props) {
  const [idx, setIdx] = useState(0);
  const [temoinOk, setTemoinOk] = useState(false);
  const [vocabOk, setVocabOk] = useState(false);
  const [porteeOk, setPorteeOk] = useState(false);
  const [zoneActive, setZoneActive] = useState<string | null>(null);
  const [vocabChoisi, setVocabChoisi] = useState<string | null>(null);
  const [porteeChoisie, setPorteeChoisie] = useState<'exclusif' | 'partiel' | null>(null);
  const [feedbackGuide, setFeedbackGuide] = useState<{
    etat: EtatMoustakchif;
    message: string;
    source?: string;
  } | null>(null);

  const cas: CasRadarDocument = CAS_RADAR_DOCUMENTS[idx];
  const complet = estCasRadarComplet({ temoinOk, vocabOk, porteeOk });
  const dejaReussi = reussis.includes(cas.id);

  function changerCas(nouvelIndex: number) {
    sonClic();
    setIdx(nouvelIndex);
    setTemoinOk(false);
    setVocabOk(false);
    setPorteeOk(false);
    setZoneActive(null);
    setVocabChoisi(null);
    setPorteeChoisie(null);
    setFeedbackGuide(null);
  }

  function cliquerZone(zoneId: string) {
    setZoneActive(zoneId);
    const res = verifierTapTemoin(cas, zoneId);
    if (res.ok) {
      sonJuste();
      setTemoinOk(true);
      setFeedbackGuide({
        etat: 'focus',
        message: `${res.feedback} انتقل الآن للنقر 2: اختر القاموس الصحيح لنوع الوثيقة.`,
        source: 'أ. أيوب SVT',
      });
    } else {
      sonFaux();
      setFeedbackGuide({
        etat: 'trap',
        message: res.feedback,
        source: 'أ. أيوب SVT',
      });
    }
  }

  function choisirVocab(optionId: string) {
    setVocabChoisi(optionId);
    const res = verifierChoixVocab(cas, optionId);
    if (res.ok) {
      sonJuste();
      setVocabOk(true);
      setFeedbackGuide({
        etat: 'focus',
        message: `${res.feedback} بقي النقر 3: تحقّق من دقّة «فقط / كليًا أم جزئيًا».`,
        source: cas.typeDoc === 'barres' ? 'أ. محمد البشير' : 'قاموس الوثائق',
      });
    } else {
      sonFaux();
      setFeedbackGuide({
        etat: 'trap',
        message: res.feedback,
        source: res.estPiegeBachir ? 'أ. محمد البشير' : 'عين المصحّح',
      });
      if (res.estPiegeBachir && onSauverIdee) {
        onSauverIdee({
          id: `trap-bachir-${cas.id}`,
          categorie: 'pieges',
          source: 'فخّ اصطدته · أ. محمد البشير',
          titre: `تجنّب أفعال المنحنى في «${cas.typeDocLabel}»`,
          regle: 'لا تستعمل «يتزايد / يتناقص» إلا مع المنحنى المستمر؛ استعمل المقارنة بالقيم مع الشاهد.',
        });
      }
    }
  }

  function choisirPortee(choix: 'exclusif' | 'partiel') {
    setPorteeChoisie(choix);
    const res = verifierChoixPortee(cas, choix);
    if (res.ok) {
      sonJuste();
      setPorteeOk(true);
      onReussi(cas.id);
      onSauverIdee?.({
        id: cas.ideeVault.id,
        categorie: 'documents',
        source: cas.ideeVault.source,
        titre: cas.ideeVault.titre,
        regle: cas.ideeVault.regle,
      });
      setFeedbackGuide({
        etat: 'approved',
        message: 'تمّ قفل الوثيقة بنجاح (+0.75ن مضمونة) وحُفظت القاعدة في «بنك أفكاري للباك».',
        source: 'أ. أيوب وأ. البشير',
      });
    } else {
      sonFaux();
      setFeedbackGuide({
        etat: 'trap',
        message: res.feedback,
        source: 'كاشف «فقط» · أ. أيوب',
      });
    }
  }

  // الرسالة الافتراضية الهادئة للمستكشف حسب المرحلة
  const guideCourant: { etat: EtatMoustakchif; message: string; source?: string } = feedbackGuide ?? {
    etat: 'focus',
    message: !temoinOk
      ? 'النقر 1: اضغط مباشرة على الشاهد (الحالة المرجعية) داخل الوثيقة قبل كتابة أيّ كلمة.'
      : !vocabOk
        ? 'النقر 2: اختر القاموس المناسب لنوع هذه الوثيقة وتفادَ فخّ الأعمدة مقابل المنحنى.'
        : 'النقر 3: افحص هل النتيجة حاسمة/كلية أم جزئية ومشروطة قبل صياغة الاستنتاج.',
    source: cas.typeDocLabel,
  };

  return (
    <section
      className="space-y-4"
      aria-label="رادار الوثيقة في 15 ثانية"
      data-testid="atelier-radar-document"
    >
      {/* ترويسة الورشة + مبدّل الـ 6 أنواع وثائق */}
      <div className="carte border-forest/25 bg-sage-soft/25 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold text-mute">
              <span>الخطوة 2 · رادار قراءة الوثائق</span>
              <span aria-hidden="true"> · </span>
              <span className="tnum">{nb(CAS_RADAR_DOCUMENTS.length)} أنواع وثائق بكالوريا</span>
            </p>
            <h2 className="font-naskh mt-0.5 text-base font-extrabold text-ink sm:text-lg">
              رادار الوثيقة في 15 ثانية: الشاهد ← القاموس الصحيح ← كاشف «فقط»
            </h2>
          </div>
          <div className="shrink-0 text-xs font-extrabold text-forest">
            متقَن:{' '}
            <span dir="ltr" style={LTR_FLEX} className="tnum inline-flex items-center gap-1">
              <span>{nb(reussis.length)}</span>
              <span>/</span>
              <span>{nb(CAS_RADAR_DOCUMENTS.length)}</span>
            </span>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5" role="tablist" aria-label="أنواع الوثائق التفاعلية">
          {CAS_RADAR_DOCUMENTS.map((item, i) => {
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
                {nb(i + 1)}. {item.typeDocLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* مرافق المستكشف الصامت */}
      <CompagnonMoustakchif
        etat={guideCourant.etat}
        message={guideCourant.message}
        source={guideCourant.source}
        indice={
          !temoinOk
            ? 'الشاهد هو الوسط أو الشخص السليم أو التركيز 0 الذي نقارن به بقيّة النتائج.'
            : !vocabOk
              ? 'الأعمدة المنفصلة تقارن قيمًا (مرتفع/منخفض)، أما المنحنى المستمر فيُقسّم لمجالات (يتزايد/يتناقص).'
              : 'انظر للأرقام جيدًا: إذا بقيت نسبة > 0% أو احتجنا عاملين معًا فالتأثير جزئي/مشروط لا «وحده فقط».'
        }
        mode={modeMoustakchif}
        onChangerMode={onChangerModeMoustakchif}
        compact
        testId="moustakchif-radar"
      />

      {/* البطاقة التفاعلية للوثيقة */}
      <article className="carte space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>
            {cas.uniteLabel} · {cas.sourceBac}
          </span>
          <span className="font-extrabold text-forest">
            {cas.typeDocLabel}
            {dejaReussi ? ' · ✓ متقَن' : ''}
          </span>
        </div>

        <div>
          <h3 className="font-naskh text-base font-black text-ink sm:text-lg">{cas.titre}</h3>
          <p className="mt-1 text-xs font-semibold text-ink-soft">التعليمة: «{cas.consigneCourte}»</p>
        </div>

        {/* مؤشّر الخطوات الثلاث (نظيف بلا كبسولات زائدة) */}
        <ol className="grid grid-cols-3 gap-2 text-center text-xs font-extrabold">
          <li
            className={`rounded-xl border px-2 py-2 ${
              temoinOk
                ? 'border-forest/40 bg-sage-soft text-forest'
                : 'border-forest bg-forest text-on-primary'
            }`}
          >
            1. الشاهد {temoinOk ? '✓' : ''}
          </li>
          <li
            className={`rounded-xl border px-2 py-2 ${
              vocabOk
                ? 'border-forest/40 bg-sage-soft text-forest'
                : temoinOk
                  ? 'border-forest bg-forest text-on-primary'
                  : 'border-line bg-bg text-mute'
            }`}
          >
            2. القاموس {vocabOk ? '✓' : ''}
          </li>
          <li
            className={`rounded-xl border px-2 py-2 ${
              porteeOk
                ? 'border-forest/40 bg-sage-soft text-forest'
                : vocabOk
                  ? 'border-forest bg-forest text-on-primary'
                  : 'border-line bg-bg text-mute'
            }`}
          >
            3. كاشف «فقط» {porteeOk ? '✓' : ''}
          </li>
        </ol>

        {/* النقر 1: الوثيقة التفاعلية القابلة للنقر لاختيار الشاهد */}
        <div className="rounded-2xl border border-line bg-bg/70 p-4">
          <p className="text-xs font-black text-ink">
            ① انقر مباشرة على <span className="text-forest">الحالة الشاهدة (المرجع)</span> داخل الوثيقة:
          </p>

          {cas.typeDoc === 'barres' || cas.typeDoc === 'gel' ? (
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-bold text-mute">{cas.axeYLabel}</p>
              <div className="grid grid-cols-3 gap-3 items-end rounded-xl border border-line bg-paper p-4">
                {cas.zones.map((z) => {
                  const selectionne = zoneActive === z.id;
                  const confirme = temoinOk && z.estTemoin;
                  const faux = selectionne && !z.estTemoin;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => cliquerZone(z.id)}
                      data-testid={`radar-zone-${z.id}`}
                      className={`group flex flex-col items-center justify-end gap-2 rounded-xl border p-2.5 text-center transition min-h-[156px] ${
                        confirme
                          ? 'border-forest bg-sage-soft/50'
                          : faux
                            ? 'border-clay bg-clay/10'
                            : 'border-line bg-bg/40 hover:border-forest'
                      }`}
                    >
                      <span className="tnum text-xs font-black text-ink">{z.valeur}</span>
                      <div className="flex h-20 w-full items-end justify-center">
                        <span
                          aria-hidden="true"
                          style={{ height: `${Math.max(14, z.hauteurPct ?? 45)}%` }}
                          className={`w-10 rounded-t-lg transition-all duration-200 ${
                            confirme
                              ? 'bg-forest'
                              : faux
                                ? 'bg-clay/70'
                                : 'bg-forest/55 group-hover:bg-forest'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] font-extrabold leading-snug text-ink">
                        {confirme ? '✓ ' : ''}
                        {z.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {cas.zones.map((z) => {
                const selectionne = zoneActive === z.id;
                const confirme = temoinOk && z.estTemoin;
                const faux = selectionne && !z.estTemoin;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => cliquerZone(z.id)}
                    data-testid={`radar-zone-${z.id}`}
                    className={`flex min-h-[60px] flex-col justify-between rounded-xl border p-3.5 text-right transition ${
                      confirme
                        ? 'border-forest bg-sage-soft/60 text-ink'
                        : faux
                          ? 'border-clay bg-clay/10 text-ink'
                          : 'border-line bg-paper text-ink hover:border-forest'
                    }`}
                  >
                    <span className="text-xs font-extrabold text-ink">
                      {confirme ? '✓ شاهد مرجعي · ' : ''}
                      {z.label}
                    </span>
                    <span className="tnum mt-1 text-xs font-bold text-forest">{z.valeur}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* النقر 2: قفل القاموس الصحيح لنوع الوثيقة */}
        {temoinOk && (
          <div className="rounded-2xl border border-line bg-bg/70 p-4 space-y-2.5">
            <p className="text-xs font-black text-ink">
              ② اختر الصياغة والقاموس المسموح لنوع هذه الوثيقة ({cas.typeDocLabel}):
            </p>
            <div className="space-y-2">
              {cas.optionsVocab.map((opt) => {
                const selectionne = vocabChoisi === opt.id;
                const estBon = vocabOk && opt.estCorrect;
                const estFaux = selectionne && !opt.estCorrect;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => choisirVocab(opt.id)}
                    data-testid={`radar-vocab-${opt.id}`}
                    className={`block min-h-[54px] w-full rounded-xl border p-3.5 text-right transition ${
                      estBon
                        ? 'border-forest bg-sage-soft/60 text-ink'
                        : estFaux
                          ? 'border-clay bg-clay/10 text-ink'
                          : 'border-line bg-paper text-ink hover:border-forest'
                    }`}
                  >
                    <span className="block text-xs font-extrabold sm:text-sm">
                      {estBon ? '✓ ' : estFaux ? '✕ ' : ''}
                      {opt.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-bold text-mute">
                      مفاتيح الأسلوب: {opt.exemples}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* النقر 3: كاشف «فقط / كليًا أم جزئيًا» (قاعدة أ. أيوب) */}
        {temoinOk && vocabOk && (
          <div className="rounded-2xl border border-line bg-bg/70 p-4 space-y-2.5">
            <p className="text-xs font-black text-ink">③ كاشف «فقط» (أ. أيوب): {cas.questionPortee}</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => choisirPortee('exclusif')}
                data-testid="radar-portee-exclusif"
                className={`min-h-[54px] rounded-xl border p-3.5 text-right text-xs font-extrabold leading-relaxed transition ${
                  porteeChoisie === 'exclusif'
                    ? cas.porteeAttendue === 'exclusif'
                      ? 'border-forest bg-sage-soft/60 text-ink'
                      : 'border-clay bg-clay/10 text-ink'
                    : 'border-line bg-paper text-ink hover:border-forest'
                }`}
              >
                {cas.labelExclusif}
              </button>
              <button
                type="button"
                onClick={() => choisirPortee('partiel')}
                data-testid="radar-portee-partiel"
                className={`min-h-[54px] rounded-xl border p-3.5 text-right text-xs font-extrabold leading-relaxed transition ${
                  porteeChoisie === 'partiel'
                    ? cas.porteeAttendue === 'partiel'
                      ? 'border-forest bg-sage-soft/60 text-ink'
                      : 'border-clay bg-clay/10 text-ink'
                    : 'border-line bg-paper text-ink hover:border-forest'
                }`}
              >
                {cas.labelPartiel}
              </button>
            </div>
          </div>
        )}

        {/* النتيجة النهائية: صياغة 20/20 الجاهزة لورقة البكالوريا */}
        {complet && (
          <div
            data-testid="radar-resultat-20"
            className="rounded-2xl border border-forest/35 bg-paper p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 text-xs font-black text-forest">
              <span>✓ صياغة 20/20 الجاهزة لورقة البكالوريا</span>
              <span className="font-bold text-mute">حُفظت القاعدة في بنك أفكارك</span>
            </div>
            <p className="font-naskh text-sm leading-loose text-ink">{cas.ouverture20}</p>
            <p className="font-naskh text-sm font-extrabold leading-loose text-forest">
              {cas.conclusion20}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {onEtapeSuivante && (
                <button
                  type="button"
                  onClick={onEtapeSuivante}
                  className="btn btn-secondary min-h-[40px] px-4 text-xs font-extrabold"
                >
                  طبّق الآن على المنحنى الحقيقي
                </button>
              )}
              <button
                type="button"
                onClick={() => changerCas((idx + 1) % CAS_RADAR_DOCUMENTS.length)}
                className="btn btn-primary min-h-[40px] px-5 text-xs font-extrabold"
              >
                {idx + 1 < CAS_RADAR_DOCUMENTS.length ? 'الوثيقة التالية ←' : 'إعادة من الوثيقة 1'}
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
