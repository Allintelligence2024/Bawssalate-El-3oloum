// src/components/methodologie/DossierExerciceDrawer.tsx
// مكوّن موحّد للوصول إلى ملفّ التمرين (السند · الوثائق · إجاباتي) داخل المحطّات 2 و3 و4.
// متوافق مع RTL على 390×844 ومع لوحة الوضع الداكن الموحّدة (#0D211B / #122A23 / #1F4A3D).

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { DocumentSvtSpec } from '../../data/methodologie/documentSvtTypes';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { sonClic } from '../../utils/son';
import { ScientificText } from '../BdiLtr';
import DocumentSvtVisuel from './DocumentSvtVisuel';

export interface DossierReponseItem {
  titre: string;
  texte: string;
}

export type DossierTabId = 'sanad' | 'docs' | 'answers';

export interface DossierExerciceDrawerProps {
  /** عرض زرّ الفتح (يوضع عادةً بجانب «مساعدة» في الشريط العلوي). */
  label?: string;
  /** نقطة تنبيه هادئة عند توفّر إجابات خطوة سابقة داخل الملف. */
  hasBadge?: boolean;
  /** تحكم خارجي اختياري بحالة الفتح (للمحطّات التي تضيف شريطًا سريعًا). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** التبويب الافتراضي عند الفتح. */
  defaultTab?: DossierTabId;
  /** سياق التمرين (السند). */
  sanadText?: string;
  /** وثيقة بصرية SVT (الشكل أ). */
  visuel?: DocumentSvtSpec;
  /** وثيقة بصرية SVT ثانية (الشكل ب). */
  visuelB?: DocumentSvtSpec;
  /** عرض مخصّص داخل تبويب الوثائق (مثل CourbeInteractive أو المخطّط الصحيح). */
  customVisualNode?: ReactNode;
  customVisualTitle?: string;
  /** نصوص الشكل (أ) والشكل (ب). */
  docA?: string;
  docB?: string;
  /** المعطيات المصادَق عليها / التصحيح الرسمي للخطوات السابقة. */
  reponsesValidees?: readonly DossierReponseItem[];
  reponsesTitre?: string;
}

export function DossierExerciceButton({
  onClick,
  hasBadge = false,
  label = 'ملفّ التمرين',
}: {
  onClick: () => void;
  hasBadge?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      data-testid="dossier-exercice-btn"
      onClick={() => {
        sonClic();
        onClick();
      }}
      className="relative inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-2.5 py-1 text-[11px] font-black text-[var(--studio-ink)] transition active:scale-[0.97] dark:border-[#1F4A3D] dark:bg-[#122A23]"
    >
      <span aria-hidden="true">📎</span>
      <span>{label}</span>
      {hasBadge && (
        <span
          aria-label="يتضمّن إجابات خطوة سابقة"
          className="h-2 w-2 rounded-full bg-sky-500"
        />
      )}
    </button>
  );
}

export default function DossierExerciceDrawer({
  label = 'ملفّ التمرين',
  hasBadge = false,
  open: controlledOpen,
  onOpenChange,
  defaultTab,
  sanadText,
  visuel,
  visuelB,
  customVisualNode,
  customVisualTitle,
  docA,
  docB,
  reponsesValidees,
  reponsesTitre = 'النتائج المصادَق عليها من الخطوات السابقة',
}: DossierExerciceDrawerProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen ?? internalOpen;

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useOverlayBackGuard(isOpen, () => setOpen(false));

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sonClic();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const tabs = useMemo(() => {
    const out: Array<{ id: DossierTabId; label: string }> = [];
    if (sanadText && sanadText.trim().length > 0) out.push({ id: 'sanad', label: 'السند' });
    if (visuel || visuelB || customVisualNode || docA || docB) out.push({ id: 'docs', label: 'الوثائق' });
    if (reponsesValidees && reponsesValidees.length > 0) out.push({ id: 'answers', label: 'إجاباتي' });
    return out;
  }, [sanadText, visuel, visuelB, customVisualNode, docA, docB, reponsesValidees]);

  const [activeTab, setActiveTab] = useState<DossierTabId>(
    defaultTab && tabs.some((t) => t.id === defaultTab) ? defaultTab : (tabs[0]?.id ?? 'docs'),
  );

  // Réinitialiser l'onglet actif uniquement à l'ouverture (jamais lors d'un clic utilisateur sur un autre onglet).
  useEffect(() => {
    if (isOpen) {
      if (defaultTab && tabs.some((t) => t.id === defaultTab)) {
        setActiveTab(defaultTab);
      } else if (tabs[0]) {
        setActiveTab(tabs[0].id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultTab]);

  const currentTab: DossierTabId = tabs.some((t) => t.id === activeTab)
    ? activeTab
    : (tabs[0]?.id ?? 'docs');

  if (tabs.length === 0) return null;

  const drawerNode = isOpen ? (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="ملفّ التمرين"
          data-testid="dossier-exercice-drawer"
          className="fixed inset-0 z-[var(--z-toast)] flex items-end justify-center bg-black/55 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => {
            sonClic();
            setOpen(false);
          }}
        >
          <div
            className="flex max-h-[82vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] shadow-2xl dark:border-[#1F4A3D] dark:bg-[#0D211B] sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* رأس الدرج */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] px-4 py-3 dark:border-[#1F4A3D]">
              <p className="text-sm font-black text-[var(--studio-ink)]">
                <span aria-hidden="true">📎 </span>ملفّ التمرين
              </p>
              <button
                type="button"
                data-testid="dossier-exercice-close"
                aria-label="إغلاق ملفّ التمرين"
                onClick={() => {
                  sonClic();
                  setOpen(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-xs font-black text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]"
              >
                ✕
              </button>
            </div>

            {/* تبويبات */}
            {tabs.length > 1 && (
              <div
                className="flex gap-1.5 border-b border-[var(--studio-border)] px-4 py-2 dark:border-[#1F4A3D]"
                role="tablist"
                aria-label="أقسام ملفّ التمرين"
              >
                {tabs.map((t) => {
                  const selected = currentTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      data-testid={`dossier-tab-${t.id}`}
                      onClick={() => {
                        sonClic();
                        setActiveTab(t.id);
                      }}
                      className={`min-h-[36px] flex-1 rounded-xl border px-2 text-xs font-black transition ${
                        selected
                          ? 'border-sky-600 bg-sky-500/18 text-[var(--studio-ink)] dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-100'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] dark:border-[#1F4A3D] dark:bg-[#122A23]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* المحتوى */}
            <div className="min-w-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
              {currentTab === 'sanad' && sanadText && (
                <div
                  data-testid="dossier-panel-sanad"
                  className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]"
                >
                  <p className="mb-1 text-[11px] font-black text-sky-700 dark:text-sky-300">السند</p>
                  <p className="whitespace-pre-line font-naskh text-[13px] leading-[1.9]">
                    <ScientificText text={sanadText} />
                  </p>
                </div>
              )}

              {currentTab === 'docs' && (
                <div data-testid="dossier-panel-docs" className="space-y-3">
                  {visuel && <DocumentSvtVisuel spec={visuel} />}
                  {visuelB && <DocumentSvtVisuel spec={visuelB} />}
                  {customVisualNode && (
                    <div className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5 dark:border-[#1F4A3D] dark:bg-[#122A23]">
                      {customVisualTitle && (
                        <p className="text-[11px] font-black text-sky-700 dark:text-sky-300">
                          {customVisualTitle}
                        </p>
                      )}
                      {customVisualNode}
                    </div>
                  )}
                  {docA && (
                    <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">
                      <p className="mb-1 text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (أ)</p>
                      <p className="font-naskh text-[13px] leading-[1.85]"><ScientificText text={docA} /></p>
                    </div>
                  )}
                  {docB && (
                    <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">
                      <p className="mb-1 text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (ب)</p>
                      <p className="font-naskh text-[13px] leading-[1.85]"><ScientificText text={docB} /></p>
                    </div>
                  )}
                </div>
              )}

              {currentTab === 'answers' && reponsesValidees && (
                <div data-testid="dossier-panel-answers" className="space-y-2">
                  <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">
                    {reponsesTitre}
                  </p>
                  {reponsesValidees.map((item, idx) => (
                    <div
                      key={`${item.titre}-${idx}`}
                      className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-sky-400/35 dark:bg-sky-500/15"
                    >
                      <p className="text-[11px] font-black text-sky-700 dark:text-sky-300">
                        {item.titre}
                      </p>
                      <p className="mt-0.5"><ScientificText text={item.texte} /></p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null;

  return (
    <>
      <DossierExerciceButton
        onClick={() => setOpen(true)}
        hasBadge={hasBadge || Boolean(reponsesValidees?.length)}
        label={label}
      />
      {drawerNode && (typeof document !== 'undefined' ? createPortal(drawerNode, document.body) : drawerNode)}
    </>
  );
}
