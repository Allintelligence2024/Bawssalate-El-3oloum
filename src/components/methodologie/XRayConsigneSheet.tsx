// ورقة أشعّة التعليمة السياقية (Contextual X-Ray Bottom Sheet) + نصّ التعليمة القابل للنقر
// يُدمج داخل مواضيع البكالوريا (SujetsOfficiels و EntraineurSujet) لكشف خطّة الفعل الأدائي والفخّ رقم 1 بلمسة واحدة دون مغادرة الورقة.

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, X } from 'lucide-react';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { preparerBoussoleConsigne } from '../../utils/boussoleSujet';
import {
  segmenterConsigneXRay,
  trouverFicheVerbeParId,
  type SegmentConsigneXRay,
} from '../../utils/xrayConsigneSegments';
import { nb } from '../../utils/dates';
import { sonClic } from '../../utils/son';
import {
  demanderPassBac,
  enregistrerUsageXRayAujourdhui,
  estPassBacActif,
  peutUtiliserXRay,
  usagesXRayAujourdhui,
} from '../../utils/passBac';
import { BdiLtr, ScientificText } from '../BdiLtr';

export interface SelectionXRayConsigne {
  consigneTexte: string;
  verbeDeclencheur: string;
  segmentClique: SegmentConsigneXRay;
}

export function ConsigneCliquableXRay({
  texte,
  verbeFallback,
  onOuvrirXRay,
  className = '',
}: {
  texte: string;
  verbeFallback: string;
  onOuvrirXRay: (sel: SelectionXRayConsigne) => void;
  className?: string;
}) {
  const segments = segmenterConsigneXRay(texte);

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (!seg.estInteractif) {
          return <ScientificText key={i} text={seg.texte} />;
        }
        return (
          <button
            key={i}
            type="button"
            data-testid={`xray-verb-btn-${i}`}
            onClick={() => {
              sonClic();
              onOuvrirXRay({
                consigneTexte: texte,
                verbeDeclencheur: seg.labelVerbe ?? verbeFallback,
                segmentClique: seg,
              });
            }}
            title={`اضغط لكشف أشعّة «${seg.labelVerbe ?? seg.texte}»`}
            className={`inline cursor-pointer rounded px-0.5 font-extrabold underline decoration-dashed decoration-2 underline-offset-4 transition-colors ${
              seg.estCueExploitation
                ? 'text-honey-ink decoration-honey-ink/70 hover:bg-honey-soft/70'
                : 'text-forest decoration-forest/70 hover:bg-sage-soft/70'
            }`}
          >
            {seg.texte}
          </button>
        );
      })}
    </span>
  );
}

export function XRayConsigneSheet({
  selection,
  onFermer,
}: {
  selection: SelectionXRayConsigne | null;
  onFermer: () => void;
}) {
  useOverlayBackGuard(Boolean(selection), onFermer);
  if (!selection) return null;

  const guide = preparerBoussoleConsigne(selection.verbeDeclencheur, selection.consigneTexte);
  const ficheVerbe = trouverFicheVerbeParId(selection.segmentClique.verbeId);
  const estCue = Boolean(selection.segmentClique.estCueExploitation);

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="أشعّة التعليمة الفورية X-Ray"
      data-testid="xray-bottom-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
      className="fixed inset-0 z-[96] flex items-end justify-center bg-black/50 backdrop-blur-[1px] sm:items-center sm:p-4"
    >
      <div className="max-h-[78dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-paper p-4 pb-6 shadow-2xl sm:rounded-3xl sm:p-5">
        {/* مقبض السحب العلوي */}
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest">
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                أشعّة التعليمة الفورية · «{selection.segmentClique.labelVerbe ?? selection.segmentClique.texte}»
              </span>
            </p>
            <h2 className="font-naskh mt-1 text-base font-black text-ink sm:text-lg">
              {guide.libelleTypeTache}
            </h2>
          </div>
          <button
            type="button"
            data-testid="btn-fermer-xray-sheet"
            onClick={onFermer}
            aria-label="إغلاق أشعّة التعليمة"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink-soft hover:border-forest hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 space-y-3.5 text-xs leading-relaxed">
          {/* 1. نوع المهمّة ودور الفعل + النطاق والوقت */}
          <div className="rounded-2xl border border-forest/25 bg-sage-soft/30 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold text-forest">
                {estCue
                  ? 'إشارة مهمّة مركّبة (استغلال وثيقة إلزامي)'
                  : `المطلوب بدقّة عند «${ficheVerbe?.verbe ?? guide.verbePrincipal}»`}
              </p>
              {guide.positionBacEstimee.tempsMax > 0 && (
                <span className="tnum rounded-md bg-paper px-2 py-0.5 text-[11px] font-black text-forest">
                  <BdiLtr>
                    {guide.positionBacEstimee.tempsMin}–{guide.positionBacEstimee.tempsMax}
                  </BdiLtr>{' '}
                  د
                </span>
              )}
            </div>
            <p className="mt-1 font-semibold text-ink">
              {estCue
                ? 'عبارة «باستغلالك للوثيقة / انطلاقًا من» تعني أنّ القفز للجواب المباشر من الحفظ يُسقط 70% من العلامة: ابدأ باستغلال كلّ شكل ثمّ استنتج ثمّ ركّب.'
                : ficheVerbe?.roleExact ?? guide.raisonTypeTache}
            </p>
            {(guide.figuresDetectees.length > 0 || guide.documentsDetectes.length > 0) && (
              <p className="mt-2 border-t border-forest/15 pt-2 text-[11px] font-extrabold text-forest-deep">
                السندات المطلوبة:{' '}
                {Array.from(new Set([...guide.figuresDetectees, ...guide.documentsDetectes])).join(
                  ' · ',
                )}
              </p>
            )}
          </div>

          {guide.alerteCameleon && (
            <div className="rounded-2xl border border-honey-line bg-honey-soft/55 px-3.5 py-2.5 font-bold text-honey-ink">
              {guide.alerteCameleon}
            </div>
          )}

          {guide.contraintesDetectees.length > 0 && (
            <div className="rounded-2xl border border-clay/30 bg-clay/8 px-3.5 py-2.5">
              <p className="font-black text-clay">قيد دقيق في التعليمة:</p>
              <p className="mt-0.5 font-semibold text-ink">
                {guide.contraintesDetectees[0].label} — {guide.contraintesDetectees[0].reglePapier}
              </p>
            </div>
          )}

          {/* 2. الخطوات المرتّبة على ورقة الإجابة مع توزيع 0.25 ن */}
          <div>
            <p className="font-black text-ink">
              الخطوات المرتّبة على ورقتك وتوزيع الـ <BdiLtr>0.25</BdiLtr> ن:
            </p>
            <ol className="mt-2 space-y-2">
              {guide.operationsCachees.length > 0
                ? guide.operationsCachees.slice(0, 4).map((op) => (
                    <li
                      key={op.ordre}
                      className="flex items-start gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2 text-ink"
                    >
                      <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-forest text-[11px] font-black text-paper">
                        {nb(op.ordre)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-black">{op.titre}</span>
                          <span className="tnum shrink-0 rounded bg-sage-soft px-1.5 py-0.5 text-[10px] font-black text-forest">
                            <BdiLtr>{op.baremeEstime}</BdiLtr> ن
                          </span>
                        </div>
                        <p className="mt-0.5 font-semibold text-ink-soft">{op.detail}</p>
                      </div>
                    </li>
                  ))
                : guide.planFeuilleExamen.slice(0, 4).map((etape, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2 text-ink"
                    >
                      <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-forest text-[11px] font-black text-paper">
                        {nb(idx + 1)}
                      </span>
                      <span className="font-semibold">{etape}</span>
                    </li>
                  ))}
            </ol>
          </div>

          {/* 3. الفخّ رقم 1 الذي يضيّع العلامة */}
          <div className="rounded-2xl border border-clay/40 bg-clay/10 p-3.5">
            <p className="inline-flex items-center gap-1.5 font-black text-clay">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الفخّ رقم 1 الذي يُضيع العلامة:</span>
            </p>
            <p className="mt-1 font-semibold text-ink">
              {ficheVerbe?.formuleInterdite ?? guide.piegesAEviter[0]}
            </p>
          </div>

          {/* 4. صيغة مضمونة */}
          {(ficheVerbe?.formuleGarantie || guide.formulesGaranties[0]) && (
            <div className="rounded-2xl border border-forest/30 bg-paper p-3">
              <p className="inline-flex items-center gap-1.5 font-black text-forest">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>صيغة 20/20 جاهزة للورقة:</span>
              </p>
              <p className="mt-1 font-semibold text-ink-soft">
                {ficheVerbe?.formuleGarantie ?? guide.formulesGaranties[0]}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onFermer}
            className="btn btn-primary min-h-[44px] w-full text-xs font-extrabold"
          >
            فهمت — العودة لورقة الموضوع
          </button>
        </div>
      </div>
    </div>
  );
}

/** خطاف بسيط لإدارة فتح وإغلاق ورقة X-Ray داخل أيّ شاشة امتحان */
export function useXRayConsigneSheet() {
  const [selection, setSelection] = useState<SelectionXRayConsigne | null>(null);
  return {
    selectionXRay: selection,
    ouvrirXRay: (sel: SelectionXRayConsigne) => {
      const actif = estPassBacActif();
      if (!peutUtiliserXRay(usagesXRayAujourdhui(), actif)) {
        demanderPassBac('xray');
        return;
      }
      if (!actif) {
        enregistrerUsageXRayAujourdhui();
      }
      setSelection(sel);
    },
    fermerXRay: () => setSelection(null),
  };
}
