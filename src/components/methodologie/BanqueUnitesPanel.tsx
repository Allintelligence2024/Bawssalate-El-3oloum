import { useMemo, useState } from 'react';
import {
  BANQUE_DOMAINES,
  BANQUE_UNITES,
  compterDefisReussis,
  lireProgressionBanque,
  marquerDefiBanqueReussi,
  type BanqueDefi,
} from '../../data/methodologie/banqueUnitesMethodo';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import Module3Poches from './Module3Poches';
import ModuleSquelette3Unites from './ModuleSquelette3Unites';
import ModuleStyloRouge from './ModuleStyloRouge';
import ModuleTexteEtSchema from './ModuleTexteEtSchema';

interface Props {
  onFermer: () => void;
}

const ENGINE_LABEL: Record<BanqueDefi['engine'], string> = {
  poches: 'اقرأ التعليمة',
  squelette: 'حلّل الوثيقة',
  stylo: 'اربط واستدلّ',
  texte_schema: 'عيّن المصحّح',
};

export default function BanqueUnitesPanel({ onFermer }: Props) {
  const [domaineId, setDomaineId] = useState<'d1' | 'd2' | 'd3'>('d1');
  const [uniteId, setUniteId] = useState<string>('u1');
  const [progression, setProgression] = useState<Record<string, true>>(() => lireProgressionBanque());
  const [defiActif, setDefiActif] = useState<BanqueDefi | null>(null);

  const domaine = BANQUE_DOMAINES.find((d) => d.id === domaineId) ?? BANQUE_DOMAINES[0];
  const unitesDomaine = useMemo(() => BANQUE_UNITES.filter((u) => u.domaineId === domaine.id), [domaine.id]);
  const uniteActive = useMemo(() => BANQUE_UNITES.find((u) => u.id === uniteId) ?? unitesDomaine[0], [uniteId, unitesDomaine]);

  function choisirDomaine(id: 'd1' | 'd2' | 'd3') {
    sonClic();
    setDomaineId(id);
    const first = BANQUE_UNITES.find((u) => u.domaineId === id);
    if (first) setUniteId(first.id);
  }

  function ouvrirDefi(defi: BanqueDefi) {
    sonClic();
    setDefiActif(defi);
  }

  function terminerDefi(defiId: string) {
    const next = marquerDefiBanqueReussi(defiId);
    setProgression(next);
    setDefiActif(null);
  }

  function fermerDefi() {
    setDefiActif(null);
  }

  if (defiActif) {
    if (defiActif.engine === 'poches') {
      return <Module3Poches onQuitter={fermerDefi} customDefis={[defiActif.defi]} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    if (defiActif.engine === 'squelette') {
      return <ModuleSquelette3Unites onQuitter={fermerDefi} customDefis={[defiActif.defi]} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    if (defiActif.engine === 'stylo') {
      return <ModuleStyloRouge onQuitter={fermerDefi} customDefis={[defiActif.defi]} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    return <ModuleTexteEtSchema onQuitter={fermerDefi} customDefis={[defiActif.defi]} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
  }

  return (
    <div data-testid="banque-unites-panel" dir="rtl" className="space-y-4">
      <section className="studio-card p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">مسار إضافي هادئ</p>
            <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">تدرّب أكثر حسب وحدتك</h2>
            <p className="text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">اختر المجال ثمّ وحدتك وتمرّن في دقيقتين بنفس الطريقة.</p>
          </div>
          <button type="button" data-testid="banque-close-btn" onClick={() => { sonClic(); onFermer(); }} className="studio-btn-quiet min-h-[44px] px-3 text-xs">رجوع</button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="المجالات">
          {BANQUE_DOMAINES.map((d) => {
            const active = d.id === domaineId;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`banque-domain-${d.id}`}
                onClick={() => choisirDomaine(d.id)}
                className={`min-h-[44px] rounded-xl border px-2 py-2 text-[11px] font-black leading-snug transition-colors ${active ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        {domaineId === 'd3' && (
          <p data-testid="banque-d3-note" className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] font-bold leading-relaxed text-amber-800 dark:text-amber-200">
            وحدات التكتونية مبرمجة في الاختبارات الفصلية وأرشيف الأفكار.
          </p>
        )}

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="الوحدات">
          {unitesDomaine.map((u) => {
            const active = u.id === uniteActive?.id;
            const done = compterDefisReussis(u.id, progression);
            const total = u.defis.length;
            return (
              <button
                key={u.id}
                type="button"
                data-testid={`banque-unit-${u.id}`}
                onClick={() => { sonClic(); setUniteId(u.id); }}
                className={`min-h-[44px] shrink-0 rounded-full border px-3 py-2 text-[11px] font-black transition-colors ${active ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}
              >
                <span>{u.titre}</span>
                <span className="mr-1 tnum">{total > 0 ? (done >= total ? ' ✓' : ` ${done}/${total}`) : ''}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2.5" data-testid="banque-defis-list">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-sm font-black text-[var(--studio-ink)]">{uniteActive?.titre}</h3>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${compterDefisReussis(uniteActive?.id ?? '', progression)}/${uniteActive?.defis.length ?? 0}`}</BdiLtr>
          </span>
        </div>

        {(uniteActive?.defis.length ?? 0) === 0 ? (
          <div data-testid="banque-empty-unit" className="studio-card p-4 text-sm font-bold text-[var(--studio-ink-muted)]">
            تحدّيات هذه الوحدة تُضاف في المرحلة التالية.
          </div>
        ) : (
          <div className="grid gap-2.5">
            {uniteActive?.defis.map((d) => {
              const done = Boolean(progression[d.id]);
              return (
                <button
                  key={d.id}
                  type="button"
                  data-testid={`banque-defi-${d.id}`}
                  onClick={() => ouvrirDefi(d)}
                  className="studio-card studio-card-interactive w-full p-4 text-right"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--studio-surface-soft)] px-2 py-0.5 text-[10px] font-black text-[var(--studio-ink-muted)]">{ENGINE_LABEL[d.engine]}</span>
                        <span className="text-[10px] font-bold text-[var(--studio-ink-muted)]">{d.duree}</span>
                      </div>
                      <p className="text-sm font-black leading-snug text-[var(--studio-ink)]">{d.titre}</p>
                    </div>
                    <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-sm font-black ${done ? 'border-emerald-500/40 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}>
                      {done ? '✓' : '←'}
                    </div>
                  </div>
                  <div className={`mt-3 rounded-xl px-3 py-2 text-[11px] font-bold leading-relaxed ${done ? 'bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'bg-[var(--studio-surface-soft)] text-[var(--studio-ink-muted)]'}`}>
                    <span className="ml-1">فكرة الباك:</span>
                    <span>{done ? d.ideeBac : 'تظهر بعد إنجاز التحدّي.'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
