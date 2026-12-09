// الفكرة E (المرحلة 2): «بنك أفكاري للباك» — دفتر الأفكار المكرّرة والفخاخ المصطادة
// مستوحى من النصيحة المشتركة للأساتذة الـ 5: «لا تحفظ الحلول، بل اجمع الأفكار المكرّرة حتى تتكرّر أمامك يوم الباك».

import { useState } from 'react';
import { BdiLtr } from '../BdiLtr';
import ExplorerMascotSvg from '../masari/ExplorerMascotSvg';
import {
  filtrerIdeesBac,
  formaterCompteurIdees,
  LIBELLES_CATEGORIE_IDEE,
  type CategorieIdeeBac,
  type IdeeBacSauvee,
} from '../../data/methodologie/moustakchifMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonJuste } from '../../utils/son';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  idees: IdeeBacSauvee[];
  onAjouterIdeePersonnelle: (titre: string, regle: string, categorie: CategorieIdeeBac) => void;
  onBasculerRevisee: (id: string) => void;
  onSupprimerPersonnelle: (id: string) => void;
}

const CATEGORIES: { id: CategorieIdeeBac | 'toutes'; label: string }[] = [
  { id: 'toutes', label: 'الكلّ' },
  { id: 'documents', label: 'تحليل الوثائق' },
  { id: 'pieges', label: 'فخاخ المصحّح' },
  { id: 'demarche578', label: 'مسعى 5–7–8' },
  { id: 'texteScientifique', label: 'النص العلمي' },
];

export default function BanqueIdeesBac({
  ouvert,
  onFermer,
  idees,
  onAjouterIdeePersonnelle,
  onBasculerRevisee,
  onSupprimerPersonnelle,
}: Props) {
  const [categorie, setCategorie] = useState<CategorieIdeeBac | 'toutes'>('toutes');
  const [modeRevision30s, setModeRevision30s] = useState(false);
  const [revelees, setRevelees] = useState<Record<string, boolean>>({});
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [titreNouveau, setTitreNouveau] = useState('');
  const [regleNouvelle, setRegleNouvelle] = useState('');
  const [catNouvelle, setCatNouvelle] = useState<CategorieIdeeBac>('documents');

  if (!ouvert) return null;

  const filtrees = filtrerIdeesBac(idees, categorie);
  const reviseesCount = idees.filter((i) => i.revisee).length;

  function soumettreIdee(e: React.FormEvent) {
    e.preventDefault();
    const t = titreNouveau.trim();
    const r = regleNouvelle.trim();
    if (!t || !r) return;
    sonJuste();
    onAjouterIdeePersonnelle(t, r, catNouvelle);
    setTitreNouveau('');
    setRegleNouvelle('');
    setAjoutOuvert(false);
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-banque-idees"
      data-testid="banque-idees-bac"
      dir="rtl"
    >
      <div className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-line bg-paper shadow-2xl sm:rounded-3xl">
        {/* الترويسة */}
        <header className="flex items-center justify-between gap-3 border-b border-line bg-bg/70 px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0" aria-hidden="true">
              <ExplorerMascotSvg className="h-full w-full" />
            </div>
            <div className="min-w-0">
              <h2 id="titre-banque-idees" className="font-naskh text-lg font-black text-ink">
                بنك أفكاري للباك
              </h2>
              <p className="text-xs font-bold text-mute">
                <span className="tnum">{formaterCompteurIdees(idees.length)} أساسية للباك</span>
                <span aria-hidden="true"> · </span>
                <span className="tnum">{nb(reviseesCount)} مُراجَعة</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق بنك أفكاري للباك"
            className="min-h-[38px] rounded-xl border border-line bg-paper px-3.5 text-xs font-extrabold text-ink transition hover:border-forest"
          >
            إغلاق ✕
          </button>
        </header>

        {/* شريط التصفية والمراجعة السريعة */}
        <div className="border-b border-line bg-paper px-5 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="تصفية الأفكار حسب المحور">
              {CATEGORIES.map((c) => {
                const actif = categorie === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={actif}
                    onClick={() => {
                      sonClic();
                      setCategorie(c.id);
                    }}
                    className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-extrabold transition whitespace-nowrap ${
                      actif
                        ? 'border-forest bg-forest text-on-primary'
                        : 'border-line bg-bg/60 text-ink-soft hover:border-forest/50 hover:text-ink'
                    }`}
                  >
                    {c.id === 'demarche578' ? (
                      <>
                        مسعى <BdiLtr>5–7–8</BdiLtr>
                      </>
                    ) : (
                      c.label
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={modeRevision30s}
                onClick={() => {
                  sonClic();
                  setModeRevision30s((v) => !v);
                  setRevelees({});
                }}
                className={`min-h-[34px] rounded-lg border px-2.5 text-[11px] font-extrabold transition whitespace-nowrap ${
                  modeRevision30s
                    ? 'border-forest bg-sage-soft text-forest'
                    : 'border-line bg-paper text-ink-soft hover:border-forest'
                }`}
              >
                {modeRevision30s ? '✓ وضع اختبار 30ث' : 'مراجعة 30ث'}
              </button>
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  setAjoutOuvert((v) => !v);
                }}
                data-testid="btn-ajouter-idee-bac"
                className="min-h-[34px] rounded-lg bg-forest px-3 text-[11px] font-extrabold text-on-primary transition hover:opacity-95 whitespace-nowrap"
              >
                {ajoutOuvert ? 'إلغاء' : '+ أضف فكرة'}
              </button>
            </div>
          </div>

          {/* نموذج إضافة فكرة جديدة من تمارين الورق */}
          {ajoutOuvert && (
            <form
              onSubmit={soumettreIdee}
              className="rounded-2xl border border-forest/30 bg-bg/75 p-3.5 space-y-2.5"
              data-testid="form-nouvelle-idee-bac"
            >
              <p className="text-xs font-extrabold text-forest">
                سجّل فكرة مكرّرة أو فخًّا اكتشفته في تمرين حللته على الورق:
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={titreNouveau}
                  onChange={(e) => setTitreNouveau(e.target.value)}
                  placeholder="عنوان الفكرة (مثل: تثبيط تنافسي Km و Vmax)"
                  aria-label="عنوان الفكرة"
                  className="sm:col-span-2 min-h-[40px] rounded-xl border border-line bg-paper px-3 text-xs font-bold text-ink focus:border-forest focus:outline-none"
                />
                <select
                  value={catNouvelle}
                  onChange={(e) => setCatNouvelle(e.target.value as CategorieIdeeBac)}
                  aria-label="محور الفكرة"
                  className="min-h-[40px] rounded-xl border border-line bg-paper px-2.5 text-xs font-bold text-ink focus:border-forest focus:outline-none"
                >
                  <option value="documents">تحليل الوثائق</option>
                  <option value="pieges">فخاخ المصحّح</option>
                  <option value="demarche578">مسعى 5–7–8</option>
                  <option value="texteScientifique">النص العلمي</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={regleNouvelle}
                onChange={(e) => setRegleNouvelle(e.target.value)}
                placeholder="القاعدة السريعة التي ستتذكّرها يوم الباك في سطر أو سطرين..."
                aria-label="القاعدة السريعة"
                className="w-full rounded-xl border border-line bg-paper p-2.5 text-xs font-semibold text-ink focus:border-forest focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn btn-primary min-h-[38px] px-4 text-xs font-extrabold"
                >
                  حفظ في بنك أفكاري ✓
                </button>
              </div>
            </form>
          )}
        </div>

        {/* قائمة الأفكار المكرّرة */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {filtrees.length === 0 ? (
            <p className="py-8 text-center text-xs font-bold text-mute">
              لا توجد أفكار في هذا المحور بعد — أضف فكرتك الأولى أو أتمم ورشة ليحفظها المستكشف تلقائيًا.
            </p>
          ) : (
            filtrees.map((idee) => {
              const estMasquee = modeRevision30s && !revelees[idee.id];
              return (
                <article
                  key={idee.id}
                  className={`rounded-2xl border p-4 transition ${
                    idee.revisee
                      ? 'border-forest/35 bg-sage-soft/30'
                      : 'border-line bg-bg/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-mute">
                    <span>
                      {LIBELLES_CATEGORIE_IDEE[idee.categorie]} · {idee.source}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sonClic();
                          onBasculerRevisee(idee.id);
                        }}
                        aria-pressed={idee.revisee}
                        className={`min-h-[30px] rounded-lg border px-2.5 text-[11px] font-extrabold transition ${
                          idee.revisee
                            ? 'border-forest/40 bg-sage-soft text-forest'
                            : 'border-line bg-paper text-ink-soft hover:border-forest hover:text-forest'
                        }`}
                      >
                        {idee.revisee ? '✓ مُتقَنة' : 'تحديد كمُراجعة'}
                      </button>
                      {idee.estPersonnelle && (
                        <button
                          type="button"
                          onClick={() => {
                            sonClic();
                            onSupprimerPersonnelle(idee.id);
                          }}
                          aria-label={`حذف الفكرة ${idee.titre}`}
                          className="font-bold text-clay hover:underline"
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="font-naskh mt-1 text-sm font-black text-ink sm:text-base">
                    {idee.titre}
                  </h3>

                  {estMasquee ? (
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setRevelees((prev) => ({ ...prev, [idee.id]: true }));
                      }}
                      className="mt-2.5 min-h-[36px] rounded-xl border border-dashed border-forest/45 bg-paper px-3.5 text-xs font-extrabold text-forest transition hover:bg-sage-soft/40"
                    >
                      تذكّر القاعدة في ذهنك ثم اضغط لكشفها ←
                    </button>
                  ) : (
                    <div className="mt-1.5 space-y-1.5 text-xs leading-relaxed">
                      <p className="font-semibold text-ink-soft">{idee.regle}</p>
                      {idee.exemplePiege && (
                        <p className="font-bold text-forest">{idee.exemplePiege}</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
