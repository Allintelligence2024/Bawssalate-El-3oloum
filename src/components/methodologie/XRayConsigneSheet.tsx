// ورقة أشعّة التعليمة السياقية (Contextual X-Ray Bottom Sheet) + نصّ التعليمة القابل للنقر
// يُدمج داخل مواضيع البكالوريا (SujetsOfficiels و EntraineurSujet) لكشف خطّة الفعل الأدائي والفخّ رقم 1 بلمسة واحدة دون مغادرة الورقة.

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, X } from 'lucide-react';
import { preparerBoussoleConsigne } from '../../utils/boussoleSujet';
import {
  segmenterConsigneXRay,
  trouverFicheVerbeParId,
  type SegmentConsigneXRay,
} from '../../utils/xrayConsigneSegments';
import { nb } from '../../utils/dates';
import { sonClic } from '../../utils/son';
import { ScientificText } from '../BdiLtr';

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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px] sm:items-center sm:p-4"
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
          {/* 1. نوع المهمّة ودور الفعل */}
          <div className="rounded-2xl border border-forest/25 bg-sage-soft/30 p-3.5">
            <p className="font-extrabold text-forest">
              {estCue
                ? 'إشارة مهمّة مركّبة (استغلال وثيقة إلزامي)'
                : `المطلوب بدقّة عند «${ficheVerbe?.verbe ?? guide.verbePrincipal}»`}
            </p>
            <p className="mt-1 font-semibold text-ink">
              {estCue
                ? 'عبارة «باستغلالك للوثيقة / انطلاقًا من» تعني أنّ القفز للجواب المباشر من الحفظ يُسقط 70% من العلامة: ابدأ باستغلال كلّ شكل ثمّ استنتج ثمّ ركّب.'
                : ficheVerbe?.roleExact ?? guide.raisonTypeTache}
            </p>
          </div>

          {/* 2. الخطوات المرتّبة على ورقة الإجابة */}
          <div>
            <p className="font-black text-ink">الخطوات المرتّبة على ورقتك:</p>
            <ol className="mt-2 space-y-2">
              {guide.planFeuilleExamen.slice(0, 4).map((etape, idx) => (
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
    ouvrirXRay: (sel: SelectionXRayConsigne) => setSelection(sel),
    fermerXRay: () => setSelection(null),
  };
}
