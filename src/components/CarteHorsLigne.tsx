// Téléchargement facultatif, en deux niveaux : l'état reflète le cache de la version ouverte,
// pas la qualité du réseau. La coquille (interface) est toujours téléchargée ; le contenu
// lourd (leçons, laboratoire Boussole, PDF) ne l'est que si l'élève le demande, et son poids
// lui est annoncé avant de commencer — sur un forfait mobile, ce n'est pas un détail.
import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import {
  etatHorsLigne,
  etatMedias,
  telechargerPackMedias,
  verifierEspaceStockage,
  viderPackMedias,
  type EtatHorsLigne,
  type EtatMedias,
} from '../utils/pwa';
import { ecrireDataSaver4G, lireDataSaver4G, surChangementDataSaver } from '../utils/dataSaver';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutTelechargerAudiosHorsLigne,
} from '../utils/passBac';
import { BoutonInstallerPwa } from './BoutonInstallerPwa';

/** En Mo, arrondi au dixième : plus lisible qu'un nombre d'octets, plus honnête qu'un arrondi entier. */
function mo(octets: number): string {
  return `${(octets / (1024 * 1024)).toFixed(1)}`;
}

export default function CarteHorsLigne() {
  const [coquille, setCoquille] = useState<EtatHorsLigne | null>(null);
  const [complet, setComplet] = useState<EtatHorsLigne | null>(null);
  const [medias, setMedias] = useState<EtatMedias | null>(null);
  const [occupé, setOccupe] = useState<'coquille' | 'complet' | 'images' | 'audios' | 'vider' | null>(null);
  const [erreur, setErreur] = useState(false);
  const [quotaInsuffisant, setQuotaInsuffisant] = useState(false);
  const [dataSaver, setDataSaver] = useState<boolean>(() => lireDataSaver4G());
  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());

  async function verifier() {
    try {
      setCoquille(await etatHorsLigne(false, 'coquille'));
      setComplet(await etatHorsLigne(false, 'complet'));
      setMedias(await etatMedias().catch(() => null));
      setErreur(false);
      setQuotaInsuffisant(false);
    } catch {
      setCoquille(null);
      setComplet(null);
      setMedias(null);
      setErreur(true);
    }
  }

  async function telecharger(portee: 'coquille' | 'complet') {
    setOccupe(portee);
    setErreur(false);
    setQuotaInsuffisant(false);
    try {
      const octetsRequis = portee === 'complet' ? (complet?.octetsContenu ?? 0) : (coquille?.octetsCoquille ?? 0);
      if (octetsRequis > 0) {
        const espace = await verifierEspaceStockage(octetsRequis);
        if (!espace.suffisant) {
          setQuotaInsuffisant(true);
          return;
        }
      }
      const etat = await etatHorsLigne(true, portee);
      if (portee === 'coquille') setCoquille(etat);
      else setComplet(etat);
      if (etat.quotaDepasse) setQuotaInsuffisant(true);
    } catch {
      setErreur(true);
    } finally {
      setOccupe(null);
    }
  }

  async function telechargerMedias(pack: 'images' | 'audios') {
    if (pack === 'audios' && !peutTelechargerAudiosHorsLigne(passActif)) {
      demanderPassBac('audios_hors_ligne');
      return;
    }
    setOccupe(pack);
    setErreur(false);
    setQuotaInsuffisant(false);
    try {
      const octetsRequis = pack === 'images' ? (medias?.octetsImages ?? 0) : (medias?.octetsAudio ?? 0);
      if (octetsRequis > 0) {
        const espace = await verifierEspaceStockage(octetsRequis);
        if (!espace.suffisant) {
          setQuotaInsuffisant(true);
          return;
        }
      }
      const etat = await telechargerPackMedias(pack);
      setMedias(etat);
      if (etat.quotaDepasse) setQuotaInsuffisant(true);
    } catch {
      setErreur(true);
    } finally {
      setOccupe(null);
    }
  }

  async function nettoyerMedias() {
    setOccupe('vider');
    setErreur(false);
    setQuotaInsuffisant(false);
    try {
      setMedias(await viderPackMedias());
    } catch {
      setErreur(true);
    } finally {
      setOccupe(null);
    }
  }

  useEffect(() => {
    void verifier();
    const unsubDataSaver = surChangementDataSaver(setDataSaver);
    const unsubPass = abonnerPassBac((e) => setPassActif(e.actif));
    return () => {
      unsubDataSaver();
      unsubPass();
    };
  }, []);

  function basculerDataSaver() {
    const suivant = !dataSaver;
    if (ecrireDataSaver4G(suivant)) {
      setDataSaver(suivant);
    }
  }

  const resteCoquille = coquille ? coquille.manquants : null;
  const resteComplet = complet ? complet.manquants : null;

  return (
    <section className="card mt-5 p-5" aria-label="العمل دون إنترنت وتوفير الأنترنت">
      <p className="eyebrow">العمل دون إنترنت وتوفير 4G</p>
      <p className="mt-2 text-xs leading-relaxed text-mute">
        الواجهة تُنزَّل تلقائيًا وتعمل دون شبكة. أمّا الدروس ومختبر البوصلة وورقتا الطباعة فهي ملفات
        ثقيلة: لا تُنزَّل إلّا إذا اخترت ذلك، ويُعلَن حجمها قبل البدء. الفيديو والملفات الخارجية ليست ضمن هذا التنزيل.
      </p>

      {/* وضع توفير الأنترنت 4G */}
      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-line bg-bg p-3.5">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-ink">وضع توفير الأنترنت 4G</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-mute">
            يمنع التخزين التلقائي لملفات الصوت والصور الثقيلة في الخلفية للحفاظ على رصيد 4G.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={dataSaver}
          aria-label="تفعيل وضع توفير الأنترنت 4G"
          onClick={basculerDataSaver}
          className={`flex min-h-[44px] min-w-[76px] shrink-0 items-center justify-center rounded-xl border px-3 text-xs font-extrabold ${
            dataSaver
              ? 'border-forest bg-forest text-paper'
              : 'border-line bg-paper text-ink-soft hover:border-forest'
          }`}
        >
          {dataSaver ? 'مفعّل' : 'متوقّف'}
        </button>
      </div>

      <p role="status" className="mt-3 text-sm font-bold text-forest-deep">
        {erreur
          ? 'تقدّمك محفوظ تلقائيًا على جهازك. التخزين المسبق للملفات الثقيلة يُتاح عند تثبيت التطبيق.'
          : resteCoquille === null
            ? 'لم يُتحقّق بعد.'
            : resteCoquille === 0
              ? 'الواجهة موجودة على الجهاز: التطبيق يفتح دون شبكة.'
              : `الواجهة غير مكتملة: ${resteCoquille} ملف من ${coquille!.total} غير موجود.`}
      </p>

      {quotaInsuffisant && (
        <p role="alert" className="mt-2 text-xs font-semibold leading-relaxed text-amber-800">
          المساحة المتاحة على الجهاز غير كافية لتنزيل المحتوى الكامل. أفرغ بعض المساحة ثم أعد المحاولة.
        </p>
      )}

      {!erreur && (
        <>
          <dl className="mt-3 space-y-1 text-xs text-mute">
            <div className="flex justify-between gap-3">
              <dt>الواجهة (تُنزَّل دائمًا)</dt>
              <dd className="tnum font-bold text-forest-deep">{coquille ? `${mo(coquille.octetsCoquille)} ميغابايت` : '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>المحتوى الكامل (الدروس + البوصلة + الأوراق)</dt>
              <dd className="tnum font-bold text-forest-deep">{complet ? `${mo(complet.octetsContenu)} ميغابايت إضافية` : '—'}</dd>
            </div>
          </dl>

          {resteComplet !== null && resteComplet > 0 && (
            <p className="mt-2 text-xs leading-relaxed text-mute">
              المحتوى غير منزَّل بعد ({resteComplet} ملف من {complet!.total} ناقص). النسخ الذي يفتح دون شبكة
              يبقى الواجهة وحدها.
            </p>
          )}
          {resteComplet === 0 && (
            <p className="mt-2 text-xs leading-relaxed text-mute">
              المحتوى الكامل موجود على الجهاز. اختبره دون اتصال قبل الاعتماد عليه.
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={occupé !== null}
              onClick={() => void telecharger('complet')}
              className="btn btn-primary min-h-[44px] flex-1 text-sm"
            >
              {occupé === 'complet' ? 'جارٍ التنزيل…' : 'تنزيل المحتوى الكامل'}
            </button>
            <button
              type="button"
              disabled={occupé !== null}
              onClick={() => void verifier()}
              className="btn btn-ghost min-h-[44px] flex-1 border border-line text-sm"
            >
              تحقّق
            </button>
          </div>
        </>
      )}

      {medias && (medias.imagesTotal > 0 || medias.audiosTotal > 0) && (
        <div className="mt-4 space-y-2.5 rounded-2xl border border-line bg-bg p-3.5">
          <p className="text-xs font-extrabold text-ink">حِزَم الوسائط الاختيارية (حسب حاجتك ورصيد 4G)</p>
          <p className="text-[11px] leading-relaxed text-mute">
            الرسوم والصوتيات لا تُنزَّل تلقائيًا أبدًا. يمكنك تحميل كل حزمة يدويًا لاستعمالها تمامًا دون إنترنت.
          </p>
          {dataSaver && (
            <p className="text-[11px] font-semibold leading-relaxed text-amber-800">
              تنبيه: وضع توفير 4G مفعّل حاليًا؛ يُستحسن تنزيل الحزم الثقيلة عبر الواي فاي.
            </p>
          )}
          <div className="space-y-2 pt-1">
            {medias.imagesTotal > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-ink">حزمة الرسوم العلمية وخرائط الذهن</p>
                  <p className="tnum text-[11px] text-mute">
                    {medias.imagesPresents} من {medias.imagesTotal} محفوظة — {mo(medias.octetsImages)} ميغابايت
                  </p>
                </div>
                <button
                  type="button"
                  disabled={occupé !== null || medias.imagesPresents === medias.imagesTotal}
                  onClick={() => void telechargerMedias('images')}
                  className="btn btn-ghost min-h-[44px] border border-line px-3 text-xs font-bold"
                >
                  {occupé === 'images'
                    ? 'جارٍ تنزيل الصور…'
                    : medias.imagesPresents === medias.imagesTotal
                      ? 'الصور مكتملة'
                      : 'تنزيل الصور والرسوم'}
                </button>
              </div>
            )}
            {medias.audiosTotal > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-ink">حزمة الصوتيات (الدروس وكبسولات المُرشد)</p>
                  <p className="tnum text-[11px] text-mute">
                    {medias.audiosPresents} من {medias.audiosTotal} محفوظة — {mo(medias.octetsAudio)} ميغابايت
                  </p>
                </div>
                <button
                  type="button"
                  disabled={occupé !== null || medias.audiosPresents === medias.audiosTotal}
                  onClick={() => void telechargerMedias('audios')}
                  className="btn btn-ghost inline-flex min-h-[44px] items-center gap-1.5 border border-line px-3 text-xs font-bold"
                >
                  {!passActif && medias.audiosPresents < medias.audiosTotal && (
                    <Lock className="h-3.5 w-3.5 text-honey-ink" aria-hidden="true" />
                  )}
                  <span>
                    {occupé === 'audios'
                      ? 'جارٍ تنزيل الصوتيات…'
                      : medias.audiosPresents === medias.audiosTotal
                        ? 'الصوتيات مكتملة'
                        : passActif
                          ? 'تنزيل الصوتيات الكاملة'
                          : 'Pass Bac · الصوتيات الكاملة'}
                  </span>
                </button>
              </div>
            )}
            {(medias.imagesPresents > 0 || medias.audiosPresents > 0) && (
              <button
                type="button"
                disabled={occupé !== null}
                onClick={() => void nettoyerMedias()}
                className="btn btn-ghost min-h-[44px] w-full border border-line text-xs text-mute"
              >
                {occupé === 'vider' ? 'جارٍ التفريغ…' : 'حذف حزم الوسائط المحفوظة لتوفير المساحة'}
              </button>
            )}
          </div>
        </div>
      )}

      <BoutonInstallerPwa />
    </section>
  );
}
