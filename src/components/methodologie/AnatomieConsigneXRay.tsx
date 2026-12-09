// مكوّن تشريح التعليمة بـ 4 عدسات ملوّنة + خريطة العمليات الخفية وتوزيع 0.25 ن (الطريقة الأولى المطوّرة)
// يُستخدم في:
//  1) محلّل التعليمة الفوري داخل مختبر الـ 26 فعلًا (الوضع الكامل)
//  2) الخطوة 1 «فكّ التعليمة» داخل EntraineurSujet (الوضع المدمج compact)

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import type {
  AnalyseConsigneXray,
  RoleAnatomieConsigne,
} from '../../data/methodologie/analyseurConsigne';
import { nb } from '../../utils/dates';
import { sonClic } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

const STYLE_SEGMENT: Record<RoleAnatomieConsigne, string> = {
  texte: '',
  verbe: 'rounded bg-sage-soft/90 px-1 font-black text-forest-deep border-b-2 border-forest',
  exploitation:
    'rounded bg-honey-soft/95 px-1 font-black text-honey-ink border-b-2 border-honey-line',
  document: 'rounded bg-paper px-1 font-extrabold text-ink ring-1 ring-line',
  contrainte: 'rounded bg-clay/15 px-1 font-black text-clay border-b-2 border-clay/60',
};

const LEGENDE_LENTILLES: {
  role: Exclude<RoleAnatomieConsigne, 'texte'>;
  label: string;
  dotClass: string;
}[] = [
  { role: 'verbe', label: 'فعل أدائي', dotClass: 'bg-forest' },
  { role: 'exploitation', label: 'إشارة استغلال', dotClass: 'bg-honey-ink' },
  { role: 'document', label: 'وثيقة / شكل', dotClass: 'bg-ink' },
  { role: 'contrainte', label: 'قيد / شرط', dotClass: 'bg-clay' },
];

export function RubanAnatomieConsigne({
  segments,
  afficherLegende = true,
  className = '',
}: {
  segments: AnalyseConsigneXray['segmentsAnatomie'];
  afficherLegende?: boolean;
  className?: string;
}) {
  const rolesPresents = new Set(segments.map((s) => s.role));

  return (
    <div className={className}>
      <p
        className="font-naskh text-base font-bold leading-[2.05] text-ink sm:text-lg"
        data-testid="xray-anatomy-strip"
      >
        {segments.map((seg, i) =>
          seg.role === 'texte' ? (
            <ScientificText key={i} text={seg.texte} />
          ) : (
            <mark
              key={i}
              title={seg.infobulle}
              className={`inline ${STYLE_SEGMENT[seg.role]}`}
            >
              {seg.texte}
            </mark>
          ),
        )}
      </p>

      {afficherLegende && (
        <div
          className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-bold text-mute"
          aria-label="مفتاح ألوان التشريح"
        >
          {LEGENDE_LENTILLES.filter((l) => rolesPresents.has(l.role)).map((l) => (
            <span key={l.role} className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${l.dotClass}`} aria-hidden="true" />
              <span>{l.label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

interface Props {
  analyse: AnalyseConsigneXray;
  /** الوضع المدمج داخل شاشة الامتحان (EntraineurSujet) لتقليل الطول العمودي على الهاتف */
  compact?: boolean;
}

export default function AnatomieConsigneXRay({ analyse, compact = false }: Props) {
  const [checksCoches, setChecksCoches] = useState<number[]>([]);

  useEffect(() => {
    setChecksCoches([]);
  }, [analyse.consigneOriginale]);

  if (analyse.scoreConfiance === 'inconnu') {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-bg/50 p-5 text-center text-xs font-bold text-mute">
        {analyse.raisonTypeTache}
      </div>
    );
  }

  const tousDocuments = Array.from(
    new Set([...analyse.figuresDetectees, ...analyse.documentsDetectes]),
  );

  function basculerCheck(idx: number) {
    sonClic();
    setChecksCoches((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
    );
  }

  return (
    <div className="space-y-3.5" data-testid="xray-resultat">
      {/* 1. بطاقة التشريح البصري بـ 4 عدسات ملوّنة */}
      <div className="rounded-2xl border border-forest/25 bg-bg/75 p-3.5 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold">
          <span className="inline-flex items-center gap-1.5 text-forest">
            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>تشريح التعليمة بـ 4 عدسات</span>
          </span>
          <span
            className={`rounded-lg px-2 py-0.5 text-[11px] font-black ${
              analyse.typeTache === 'complexe'
                ? 'bg-honey-soft text-honey-ink'
                : 'bg-sage-soft text-forest'
            }`}
          >
            {analyse.typeTache === 'complexe'
              ? 'مهمة مركّبة (مفتوحة)'
              : 'مهمة بسيطة (مغلقة)'}
          </span>
        </div>

        <RubanAnatomieConsigne segments={analyse.segmentsAnatomie} />

        {/* شريط المؤشّرات الـ 3 الدقيقة (العمليات الخفية · الموقع والوقت · السندات) */}
        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-line pt-3 sm:grid-cols-3">
          <div className="min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-xs">
            <p className="inline-flex items-center gap-1 text-[10.5px] font-bold text-mute">
              <Layers className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
              <span>العمليات المطلوبة</span>
            </p>
            <p className="mt-0.5 font-black text-ink">
              <span className="tnum">{nb(analyse.operationsCachees.length)}</span>{' '}
              {analyse.typeTache === 'complexe' ? 'خطوات مخفية مرتّبة' : 'خطوة مباشرة واضحة'}
            </p>
          </div>

          <div className="min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-xs">
            <p className="inline-flex items-center gap-1 text-[10.5px] font-bold text-mute">
              <Clock className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
              <span>الموقع والوقت المقترح</span>
            </p>
            <p className="mt-0.5 font-black text-ink">
              <BdiLtr>
                {analyse.positionBacEstimee.tempsMin}–{analyse.positionBacEstimee.tempsMax}
              </BdiLtr>{' '}
              د · <span className="font-bold text-ink-soft">{analyse.positionBacEstimee.exerciceLabel}</span>
            </p>
          </div>

          <div className="min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-xs">
            <p className="inline-flex items-center gap-1 text-[10.5px] font-bold text-mute">
              <FileText className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
              <span>السندات والأشكال المستهدفة</span>
            </p>
            <p className="mt-0.5 font-extrabold text-ink">
              {tousDocuments.length > 0 ? tousDocuments.join(' · ') : 'استرجاع مباشر من المكتسبات'}
            </p>
          </div>
        </div>

        <p className="mt-2.5 text-xs font-semibold leading-relaxed text-ink-soft">
          {analyse.raisonTypeTache}
        </p>
      </div>

      {/* 2. تنبيه الفعل الحِربائي أو قاعدة فصل «حلّل ≠ فسّر» */}
      {analyse.alerteCameleon && (
        <div
          role="alert"
          data-testid="xray-cameleon-alert"
          className="flex items-start gap-2.5 rounded-2xl border-2 border-honey-line bg-honey-soft/55 p-3.5 text-xs font-extrabold leading-relaxed text-honey-ink"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">{analyse.alerteCameleon}</span>
        </div>
      )}

      {/* 3. القيود والشروط الدقيقة المرصودة في نصّ التعليمة */}
      {analyse.contraintesDetectees.length > 0 && (
        <div
          className="rounded-2xl border border-clay/30 bg-clay/8 p-3.5"
          data-testid="xray-constraints-box"
        >
          <p className="inline-flex items-center gap-1.5 text-xs font-black text-clay">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>قيود وشروط دقيقة في التعليمة (إهمالها يُسقط العلامة):</span>
          </p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed">
            {analyse.contraintesDetectees.map((c) => (
              <li
                key={c.id}
                className="rounded-xl border border-clay/20 bg-paper px-3 py-2 text-ink"
              >
                <span className="font-black text-clay">{c.label}: </span>
                <span className="font-semibold text-ink-soft">{c.reglePapier}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 4. خريطة الخطوات وتوزيع الـ 0.25 ن التقديري على الورقة */}
      <div className="rounded-2xl border border-forest/35 bg-paper p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-black text-forest sm:text-sm">
            خريطة ورقة إجابتك + توزيع الـ <BdiLtr>0.25</BdiLtr> ن المتوقّع:
          </p>
          {analyse.figuresMultiples && (
            <span className="rounded-md bg-sage-soft px-2 py-0.5 text-[10.5px] font-black text-forest">
              استغلال كلّ شكل على حدة
            </span>
          )}
        </div>

        <ol className="mt-2.5 space-y-2" data-testid="xray-operations-list">
          {analyse.operationsCachees.map((op) => (
            <li
              key={op.ordre}
              className="flex items-start gap-2.5 rounded-xl border border-line bg-bg/65 px-3 py-2.5 text-xs leading-relaxed"
            >
              <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-forest text-[11px] font-black text-on-primary">
                {nb(op.ordre)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-black text-ink">{op.titre}</p>
                  <span className="tnum shrink-0 rounded-md bg-sage-soft/80 px-1.5 py-0.5 text-[10.5px] font-black text-forest">
                    <BdiLtr>{op.baremeEstime}</BdiLtr> ن
                  </span>
                </div>
                <p className="mt-0.5 font-semibold text-ink-soft">{op.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* 5. بطاقات الأفعال + قائمة التحقّق في 15 ثانية + الصيغ المضمونة (في الوضع الكامل) */}
      {!compact && (
        <>
          {analyse.verbesDetectes.length > 0 && (
            <div className="rounded-2xl border border-line bg-bg/70 p-4">
              <p className="text-[11px] font-extrabold text-mute">
                الأفعال الأدائية المكتشفة بترتيب التنفيذ ({nb(analyse.verbesDetectes.length)}):
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {analyse.verbesDetectes.map((v, idx) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-forest/25 bg-paper px-3 py-2.5 text-xs"
                  >
                    <p className="font-black text-forest">
                      <span className="tnum">{nb(idx + 1)}. </span>
                      {v.verbe}
                    </p>
                    <p className="mt-0.5 font-semibold leading-relaxed text-ink-soft">
                      {v.roleExact}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analyse.checklistAvantEcrire.length > 0 && (
            <div
              className="rounded-2xl border border-forest/25 bg-sage-soft/25 p-4"
              data-testid="xray-prewrite-checklist"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-black text-forest">
                  فحص الـ 15 ثانية قبل أن تضع القلم على الورقة:
                </p>
                <span className="tnum text-[11px] font-extrabold text-forest">
                  <BdiLtr>
                    {checksCoches.length}/{analyse.checklistAvantEcrire.length}
                  </BdiLtr>
                </span>
              </div>
              <div className="mt-2.5 space-y-1.5">
                {analyse.checklistAvantEcrire.map((item, idx) => {
                  const coche = checksCoches.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => basculerCheck(idx)}
                      aria-pressed={coche}
                      className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                        coche
                          ? 'border-forest bg-sage-soft/75 text-forest-deep'
                          : 'border-line bg-paper text-ink hover:border-forest/50'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          coche ? 'text-forest' : 'text-mute/50'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 leading-relaxed">{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {analyse.formulesGaranties.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-forest/30 bg-sage-soft/40 p-3.5 text-xs leading-relaxed">
                <p className="font-black text-forest">✓ صيغ مضمونة في سلم التنقيط:</p>
                <ul className="mt-1.5 space-y-1.5 font-semibold text-ink">
                  {analyse.formulesGaranties.map((f, idx) => (
                    <li key={idx}>• {f}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-clay/30 bg-clay/8 p-3.5 text-xs leading-relaxed">
                <p className="font-black text-clay">✕ فخاخ تُفقدك العلامة:</p>
                <ul className="mt-1.5 space-y-1.5 font-semibold text-ink">
                  {analyse.piegesAEviter.map((p, idx) => (
                    <li key={idx}>• {p}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
