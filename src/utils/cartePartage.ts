// src/utils/cartePartage.ts
// مولّد بطاقات التحدّي والانتصار محليًّا 100% على Canvas دون إنترنت أو خادم.
// يدعم صيغتين:
//   - 'carre' (1080×1080) لمجموعات تيليغرام وإنستغرام
//   - 'story' (1080×1920) لستوريات إنستغرام وواتساب
// ويدعم نموذجين للجيل Z:
//   - 'victoire': بطاقة فخر بلا إحراج (لا تعرض أبدًا نقطة < 10/20 محرجة)
//   - 'defi_piege': بطاقة «تحدّي فخّ الباك — 90% يغلطو هنا، فخّ ولا صحيح؟»

export type FormatCartePartage = 'carre' | 'story';
export type VarianteCartePartage = 'victoire' | 'defi_piege';

export interface DonneesCartePartage {
  badgeAr: string;
  titreAr: string;
  scorePrincipal: string;
  sousTitreAr: string;
  detailsAr: string[];
  accent?: 'forest' | 'honey';
  format?: FormatCartePartage;
  variante?: VarianteCartePartage;
  /** جملة الفخّ المعروضة في بطاقة تحدّي فخّ الباك */
  enoncePiegeAr?: string;
  /** السؤال السياقي (اختياري) في بطاقة تحدّي فخّ الباك */
  questionPiegeAr?: string;
  /** اسم الوحدة (اختياري) */
  uniteAr?: string;
}

/** يبني بطاقة فخر لاختبار الجاهزية (/20) دون عرض نقطة محرجة أقلّ من 10/20. */
export function creerDonneesCarteFierteReadiness(params: {
  noteSur20: number;
  labelPortee: string;
  connaissance: number;
  methodologie: number;
  redaction: number;
  premiereNote?: number | null;
}): DonneesCartePartage {
  const { noteSur20, labelPortee, connaissance, methodologie, redaction, premiereNote } = params;
  const estConfortable = noteSur20 >= 10;
  const delta =
    premiereNote !== undefined && premiereNote !== null
      ? Math.round((noteSur20 - premiereNote) * 100) / 100
      : null;

  if (!estConfortable) {
    // بطاقة فخر بلا إحراج: تُبرز النقاط المضمونة والجهد الفعلي بدل عرض علامة تحت المعدّل
    const pointsProteges = Math.max(1, Math.round(noteSur20 * 4) / 4);
    return {
      variante: 'victoire',
      badgeAr: 'خطوة ثابتة نحو الباك · علوم تجريبية',
      titreAr: `ثبّتُّ نقاطي في ${labelPortee}`,
      scorePrincipal: `+${pointsProteges.toFixed(2)} ن مضمونة`,
      sousTitreAr: 'كشفت ثغراتي اليوم قبل جوان — والجاي أقوى بإذن الله',
      detailsAr: [
        `تمّ تشخيص 3 محاور رسمية (المعارف · المنهجية · الاستدلال)`,
        delta !== null && delta > 0
          ? `تقدّم واضح بمقدار +${delta.toFixed(2)} ن عن أول محاولة`
          : 'خطة سدّ الفجوات جاهزة على بوصلة العلوم',
      ],
      accent: 'forest',
    };
  }

  return {
    variante: 'victoire',
    badgeAr: 'اختبار جاهزية الباك · علوم تجريبية',
    titreAr: labelPortee,
    scorePrincipal: `${noteSur20.toFixed(2)} / 20`,
    sousTitreAr: `المعارف ${connaissance.toFixed(2)}/5 · المنهجية ${methodologie.toFixed(2)}/7 · الاستدلال ${redaction.toFixed(2)}/8`,
    detailsAr:
      delta !== null
        ? [
            `التطوّر منذ أول اختبار: ${premiereNote!.toFixed(2)} ← ${noteSur20.toFixed(2)} / 20`,
          ]
        : ['تقييم محلي فوري بسلّم البكالوريا (0.25 ن)'],
    accent: noteSur20 >= 12 ? 'honey' : 'forest',
  };
}

/** يبني بطاقة «تحدّي فخّ الباك» بنقرة واحدة للمشاركة في مجموعات تيليغرام وستوري إنستغرام. */
export function creerDonneesCarteDefiPiege(params: {
  enonce: string;
  question?: string;
  uniteTitre: string;
  lecon?: string;
}): DonneesCartePartage {
  return {
    variante: 'defi_piege',
    badgeAr: 'تحدّي فخّ الباك · علوم تجريبية',
    titreAr: '90% يغلطو هنا — فخّ ولا صحيح؟',
    scorePrincipal: 'فخّ ولا صحيح؟',
    sousTitreAr: params.uniteTitre,
    enoncePiegeAr: params.enonce,
    questionPiegeAr: params.question,
    uniteAr: params.uniteTitre,
    detailsAr: [
      params.lecon ? `من درس: ${params.lecon}` : params.uniteTitre,
      'أرسل جوابك في المجموعة واختبر أصدقاءك!',
    ],
    accent: 'honey',
  };
}

function dessinerRectArrondi(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function decouperLignes(
  ctx: CanvasRenderingContext2D,
  texte: string,
  largeurMax: number,
): string[] {
  const mots = texte.trim().split(/\s+/);
  const lignes: string[] = [];
  let courante = '';
  for (const mot of mots) {
    const essai = courante ? `${courante} ${mot}` : mot;
    if (ctx.measureText(essai).width <= largeurMax || !courante) {
      courante = essai;
    } else {
      lignes.push(courante);
      courante = mot;
    }
  }
  if (courante) lignes.push(courante);
  return lignes;
}

export async function genererCartePartageBlob(
  donnees: DonneesCartePartage,
  formatOverride?: FormatCartePartage,
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const format: FormatCartePartage = formatOverride ?? donnees.format ?? 'carre';
  const estStory = format === 'story';
  const largeur = 1080;
  const hauteur = estStory ? 1920 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = largeur;
  canvas.height = hauteur;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const estHoney = donnees.accent === 'honey' || donnees.variante === 'defi_piege';
  const estDefiPiege = donnees.variante === 'defi_piege';

  // الخلفية المتدرّجة بألوان بوصلة العلوم
  const bg = ctx.createLinearGradient(0, 0, largeur, hauteur);
  bg.addColorStop(0, '#0d221b');
  bg.addColorStop(0.5, '#16382d');
  bg.addColorStop(1, '#204e3e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, largeur, hauteur);

  // هالات ضوئية ناعمة
  const glow1 = ctx.createRadialGradient(900, estStory ? 260 : 160, 20, 900, estStory ? 260 : 160, 460);
  glow1.addColorStop(0, estHoney ? 'rgba(232, 174, 41, 0.28)' : 'rgba(127, 184, 150, 0.24)');
  glow1.addColorStop(1, 'rgba(22, 56, 45, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, largeur, hauteur);

  const glow2 = ctx.createRadialGradient(180, hauteur - 180, 20, 180, hauteur - 180, 420);
  glow2.addColorStop(0, 'rgba(227, 201, 143, 0.18)');
  glow2.addColorStop(1, 'rgba(22, 56, 45, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, largeur, hauteur);

  // إطار داخلي أنيق
  ctx.strokeStyle = 'rgba(227, 201, 143, 0.30)';
  ctx.lineWidth = 3;
  dessinerRectArrondi(ctx, 56, 56, largeur - 112, hauteur - 112, 46);
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // إزاحة عمودية ذكية ليتوسّط التصميم بجمال في صيغة الستوري 9:16
  const offsetY = estStory ? 220 : 0;

  // شارة الهوية العلوية
  const badgeY = 118 + offsetY;
  dessinerRectArrondi(ctx, 250, badgeY, 580, 64, 32);
  ctx.fillStyle = estHoney ? 'rgba(232, 174, 41, 0.18)' : 'rgba(158, 224, 184, 0.15)';
  ctx.fill();
  ctx.strokeStyle = estHoney ? 'rgba(232, 174, 41, 0.58)' : 'rgba(158, 224, 184, 0.48)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = estHoney ? '#f3d89b' : '#b4ecc8';
  ctx.font = '700 28px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(donnees.badgeAr, 540, badgeY + 32);

  if (estDefiPiege) {
    // ── تصميم بطاقة «تحدّي فخّ الباك» ──
    ctx.fillStyle = '#fffef8';
    ctx.font = '900 50px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    const lignesTitre = decouperLignes(ctx, donnees.titreAr, 860).slice(0, 2);
    lignesTitre.forEach((ligne, idx) => {
      ctx.fillText(ligne, 540, badgeY + 138 + idx * 66);
    });

    // بطاقة العبارة / الفخّ المركزية
    const cardY = badgeY + (lignesTitre.length > 1 ? 260 : 210);
    const cardH = estStory ? 560 : 380;
    dessinerRectArrondi(ctx, 110, cardY, 860, cardH, 38);
    ctx.fillStyle = 'rgba(255, 254, 248, 0.09)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 174, 41, 0.65)';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    let curY = cardY + 58;
    if (donnees.questionPiegeAr) {
      ctx.fillStyle = '#d7e8dc';
      ctx.font = '700 26px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
      const qLines = decouperLignes(ctx, `السؤال: ${donnees.questionPiegeAr}`, 760).slice(0, 2);
      qLines.forEach((l) => {
        ctx.fillText(l, 540, curY);
        curY += 38;
      });
      curY += 20;
    }

    const textePiege = `« ${donnees.enoncePiegeAr || donnees.sousTitreAr} »`;
    ctx.fillStyle = '#fffef8';
    ctx.font = '800 38px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    const pLines = decouperLignes(ctx, textePiege, 760).slice(0, estStory ? 6 : 4);
    const blockStart = Math.max(curY + 26, cardY + cardH / 2 - ((pLines.length - 1) * 52) / 2 - 20);
    pLines.forEach((l, idx) => {
      ctx.fillText(l, 540, blockStart + idx * 54);
    });

    // شريطا التصويت البصريان (فخّ | صحيح)
    const btnsY = cardY + cardH + 46;
    dessinerRectArrondi(ctx, 140, btnsY, 370, 82, 24);
    ctx.fillStyle = 'rgba(232, 174, 41, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 174, 41, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#f8e3b0';
    ctx.font = '900 34px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText('فخّ رسمي!', 325, btnsY + 41);

    dessinerRectArrondi(ctx, 570, btnsY, 370, 82, 24);
    ctx.fillStyle = 'rgba(127, 184, 150, 0.20)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(158, 224, 184, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#b9f0ce';
    ctx.fillText('عبارة صحيحة ✓', 755, btnsY + 41);

    // تفاصيل الوحدة
    const metaY = btnsY + 132;
    ctx.fillStyle = '#d7e8dc';
    ctx.font = '600 26px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(donnees.detailsAr[0] ?? donnees.sousTitreAr, 540, metaY);
  } else {
    // ── تصميم بطاقة الفخر والانتصار ──
    ctx.fillStyle = '#fffef8';
    ctx.font = '800 48px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    const lignesTitre = decouperLignes(ctx, donnees.titreAr, 840).slice(0, 2);
    lignesTitre.forEach((ligne, idx) => {
      ctx.fillText(ligne, 540, badgeY + 132 + idx * 62);
    });

    const carteY = badgeY + (lignesTitre.length > 1 ? 254 : 218);
    const carteH = estStory ? 340 : 260;
    dessinerRectArrondi(ctx, 130, carteY, 820, carteH, 36);
    ctx.fillStyle = 'rgba(255, 254, 248, 0.08)';
    ctx.fill();
    ctx.strokeStyle = estHoney ? 'rgba(227, 201, 143, 0.65)' : 'rgba(127, 184, 150, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = estHoney ? '#f3d89b' : '#9ee0b8';
    const tailleScore = donnees.scorePrincipal.length > 10 ? 74 : 114;
    ctx.font = `900 ${tailleScore}px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif`;
    ctx.fillText(donnees.scorePrincipal, 540, carteY + (estStory ? 130 : 108));

    ctx.fillStyle = '#f6f6ee';
    ctx.font = '700 32px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    const lignesSous = decouperLignes(ctx, donnees.sousTitreAr, 740).slice(0, 2);
    lignesSous.forEach((ligne, idx) => {
      ctx.fillText(ligne, 540, carteY + (estStory ? 235 : 192) + idx * 40);
    });

    let detailY = carteY + carteH + 62;
    ctx.font = '600 28px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    for (const detail of donnees.detailsAr.slice(0, 3)) {
      dessinerRectArrondi(ctx, 140, detailY - 29, 800, 58, 18);
      ctx.fillStyle = 'rgba(10, 15, 12, 0.28)';
      ctx.fill();
      ctx.fillStyle = '#eef4ef';
      ctx.fillText(detail, 540, detailY);
      detailY += 74;
    }
  }

  // التذييل الرسمي للتطبيق (ثابت أسفل البطاقة في كلتا الصيغتين)
  const footerLineY = hauteur - 164;
  ctx.strokeStyle = 'rgba(255, 254, 248, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, footerLineY);
  ctx.lineTo(930, footerLineY);
  ctx.stroke();

  ctx.fillStyle = '#e3c98f';
  ctx.font = '800 30px Cairo, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('بوصلة العلوم · باك علوم تجريبية الجزائر', 540, footerLineY + 48);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function partagerOuTelechargerCarte(
  donnees: DonneesCartePartage,
  nomFichier = 'bousala-al-ouloum-result.png',
  formatOverride?: FormatCartePartage,
): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const format = formatOverride ?? donnees.format ?? 'carre';
    const blob = await genererCartePartageBlob(donnees, format);
    if (!blob) return 'error';

    const fichierFinal =
      format === 'story' && !nomFichier.includes('story')
        ? nomFichier.replace(/\.png$/i, '-story.png')
        : nomFichier;

    const fichier = new File([blob], fichierFinal, { type: 'image/png' });
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };

    if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [fichier] }))) {
      try {
        await nav.share({
          title: donnees.variante === 'defi_piege' ? 'تحدّي فخّ الباك — بوصلة العلوم' : 'بوصلة العلوم — إنجازي اليوم',
          text:
            donnees.variante === 'defi_piege'
              ? `${donnees.titreAr}\n«${donnees.enoncePiegeAr ?? ''}»\nبوصلة العلوم`
              : `${donnees.titreAr}: ${donnees.scorePrincipal} · بوصلة العلوم`,
          files: [fichier],
        });
        return 'shared';
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return 'shared';
        }
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fichierFinal;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    return 'downloaded';
  } catch {
    return 'error';
  }
}
