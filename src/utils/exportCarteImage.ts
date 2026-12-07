// src/utils/exportCarteImage.ts
// تصدير «ورقة نجاة الصباح» كصورة PNG جاهزة للحفظ في المعرض أو المشاركة (تيليغرام / واتساب)
// 100% محلي عبر Canvas دون إنترنت، مع أداة حفظ صور البطاقات البصرية (Mindmap WebP).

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

export interface DonneesFeuilleSauvetage {
  titreUnites: string;
  pourcentPret: number;
  pieges: string[];
  motsManquants?: string[];
}

export async function genererFeuilleSauvetageBlob(
  donnees: DonneesFeuilleSauvetage,
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // خلفية دافئة مريحة للقراءة الصباحية قبل الفرض
  const bg = ctx.createLinearGradient(0, 0, 1080, 1350);
  bg.addColorStop(0, '#f8f5ec');
  bg.addColorStop(1, '#eef3eb');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // رأس أخضر غابي رسمي
  dessinerRectArrondi(ctx, 48, 48, 984, 210, 34);
  const headBg = ctx.createLinearGradient(48, 48, 1032, 258);
  headBg.addColorStop(0, '#16352a');
  headBg.addColorStop(1, '#265947');
  ctx.fillStyle = headBg;
  ctx.fill();

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#e3c98f';
  ctx.font = '700 28px Cairo, "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('ورقة نجاة الصباح · اقرأها في 60 ثانية قبل الامتحان', 980, 110);

  ctx.fillStyle = '#fffef8';
  ctx.font = '900 44px Cairo, "IBM Plex Sans Arabic", sans-serif';
  const lignesTitre = decouperLignes(ctx, donnees.titreUnites, 720).slice(0, 2);
  lignesTitre.forEach((l, i) => {
    ctx.fillText(l, 980, 174 + i * 50);
  });

  // شارة نسبة الجاهزية على اليسار
  dessinerRectArrondi(ctx, 84, 96, 178, 112, 24);
  ctx.fillStyle = 'rgba(227, 201, 143, 0.2)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(227, 201, 143, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3d89b';
  ctx.font = '900 50px Cairo, "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(`${donnees.pourcentPret}%`, 173, 144);
  ctx.fillStyle = '#eef4ef';
  ctx.font = '700 20px Cairo, "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('جاهزية الفرض', 173, 186);

  // قسم الفخاخ التي تُراجع صباحًا
  ctx.textAlign = 'right';
  let y = 314;
  ctx.fillStyle = '#16352a';
  ctx.font = '900 34px Cairo, "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('فخاخ قاتلة تجنّبها في الورقة المزدوجة:', 990, y);
  y += 50;

  const items = [
    ...donnees.pieges.slice(0, 5),
    'في التحليل: تعريف بالوثيقة + مجالات بالأرقام والوحدات + مقارنة بالشاهد + استنتاج.',
  ];

  ctx.font = '700 26px Cairo, "IBM Plex Sans Arabic", sans-serif';
  for (let i = 0; i < items.length; i++) {
    const lignes = decouperLignes(ctx, items[i], 850).slice(0, 2);
    const hauteurBloc = lignes.length > 1 ? 114 : 84;
    dessinerRectArrondi(ctx, 48, y, 984, hauteurBloc, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#d8dfd5';
    ctx.lineWidth = 2;
    ctx.stroke();

    // دائرة الرقم
    ctx.beginPath();
    ctx.arc(984, y + hauteurBloc / 2, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#e6f0ea';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#16352a';
    ctx.font = '800 24px Cairo, "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(String(i + 1), 984, y + hauteurBloc / 2 + 1);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1f2924';
    ctx.font = '700 25px Cairo, "IBM Plex Sans Arabic", sans-serif';
    lignes.forEach((l, li) => {
      const ly = lignes.length > 1 ? y + 38 + li * 38 : y + hauteurBloc / 2;
      ctx.fillText(l, 940, ly);
    });

    y += hauteurBloc + 18;
  }

  // كلمات مفتاحية ناقصة إن وجدت
  if (donnees.motsManquants && donnees.motsManquants.length > 0 && y < 1140) {
    y += 10;
    dessinerRectArrondi(ctx, 48, y, 984, 118, 22);
    ctx.fillStyle = '#fff5ee';
    ctx.fill();
    ctx.strokeStyle = '#e5b89b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#9a3b26';
    ctx.font = '800 24px Cairo, "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText('كلمات مفتاحية لا تنسها في النص العلمي:', 994, y + 38);

    ctx.fillStyle = '#2d241e';
    ctx.font = '700 24px Cairo, "IBM Plex Sans Arabic", sans-serif';
    const ligneMots = decouperLignes(
      ctx,
      donnees.motsManquants.slice(0, 6).join(' · '),
      920,
    )[0];
    if (ligneMots) {
      ctx.fillText(ligneMots, 994, y + 82);
    }
  }

  // تذييل
  ctx.textAlign = 'center';
  ctx.fillStyle = '#265947';
  ctx.font = '800 26px Cairo, "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('بوصلة العلوم · باك علوم تجريبية الجزائر · بالتوفيق غدًا!', 540, 1295);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function exporterFeuilleSauvetageImage(
  donnees: DonneesFeuilleSauvetage,
  nomFichier = 'bousala-feuille-sauvetage.png',
): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const blob = await genererFeuilleSauvetageBlob(donnees);
    if (!blob) return 'error';

    const fichier = new File([blob], nomFichier, { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [fichier] }))) {
      try {
        await nav.share({
          title: 'ورقة نجاة الصباح · بوصلة العلوم',
          text: `${donnees.titreUnites} — ورقة نجاة قبل الفرض`,
          files: [fichier],
        });
        return 'shared';
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return 'shared';
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomFichier;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    return 'downloaded';
  } catch {
    return 'error';
  }
}

/** يحفظ صورة بطاقة بصرية (WebP محلية) مباشرة على جهاز التلميذ للمراجعة بلا إنترنت. */
export async function sauvegarderImageLocale(
  urlImage: string,
  nomFichier: string,
): Promise<'downloaded' | 'error'> {
  try {
    const resp = await fetch(urlImage);
    if (!resp.ok) return 'error';
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomFichier;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    return 'downloaded';
  } catch {
    return 'error';
  }
}
