// src/utils/cartePartage.ts
// مولّد بطاقات التحدّي والنتائج (1080×1080 PNG) محليًّا 100% على Canvas دون إنترنت أو خادم.
// مُصمّم للمشاركة السريعة في مجموعات تيليغرام وإنستغرام بكالوريا الجزائر.

export interface DonneesCartePartage {
  badgeAr: string;
  titreAr: string;
  scorePrincipal: string;
  sousTitreAr: string;
  detailsAr: string[];
  accent?: 'forest' | 'honey';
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
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const estHoney = donnees.accent === 'honey';

  // الخلفية المتدرّجة بألوان بوصلة العلوم (غابة الصنوبر والذهب الدافئ)
  const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
  bg.addColorStop(0, '#102921');
  bg.addColorStop(0.55, '#183d31');
  bg.addColorStop(1, '#225342');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1080);

  // هالة خفيفة أعلى اليمين وأسفل اليسار
  const glow1 = ctx.createRadialGradient(900, 160, 20, 900, 160, 420);
  glow1.addColorStop(0, estHoney ? 'rgba(227, 201, 143, 0.24)' : 'rgba(127, 184, 150, 0.22)');
  glow1.addColorStop(1, 'rgba(24, 61, 49, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 1080, 1080);

  const glow2 = ctx.createRadialGradient(180, 920, 20, 180, 920, 380);
  glow2.addColorStop(0, 'rgba(227, 201, 143, 0.16)');
  glow2.addColorStop(1, 'rgba(24, 61, 49, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, 1080, 1080);

  // إطار داخلي أنيق
  ctx.strokeStyle = 'rgba(227, 201, 143, 0.28)';
  ctx.lineWidth = 3;
  dessinerRectArrondi(ctx, 56, 56, 968, 968, 44);
  ctx.stroke();

  // شارة الهوية العلوية
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  dessinerRectArrondi(ctx, 290, 118, 500, 62, 31);
  ctx.fillStyle = 'rgba(227, 201, 143, 0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(227, 201, 143, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#e3c98f';
  ctx.font = '700 28px Cairo, "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(donnees.badgeAr, 540, 149);

  // العنوان الرئيسي
  ctx.fillStyle = '#fffef8';
  ctx.font = '800 48px Cairo, "IBM Plex Sans Arabic", sans-serif';
  const lignesTitre = decouperLignes(ctx, donnees.titreAr, 840).slice(0, 2);
  lignesTitre.forEach((ligne, idx) => {
    ctx.fillText(ligne, 540, 250 + idx * 62);
  });

  // البطاقة المركزية للنتيجة
  const carteY = lignesTitre.length > 1 ? 372 : 336;
  dessinerRectArrondi(ctx, 130, carteY, 820, 260, 36);
  ctx.fillStyle = 'rgba(255, 254, 248, 0.08)';
  ctx.fill();
  ctx.strokeStyle = estHoney ? 'rgba(227, 201, 143, 0.65)' : 'rgba(127, 184, 150, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = estHoney ? '#f3d89b' : '#9ee0b8';
  ctx.font = '900 118px Cairo, "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(donnees.scorePrincipal, 540, carteY + 110);

  ctx.fillStyle = '#f6f6ee';
  ctx.font = '700 32px Cairo, "IBM Plex Sans Arabic", sans-serif';
  const lignesSous = decouperLignes(ctx, donnees.sousTitreAr, 740).slice(0, 2);
  lignesSous.forEach((ligne, idx) => {
    ctx.fillText(ligne, 540, carteY + 195 + idx * 38);
  });

  // تفاصيل سريعة أسفل النتيجة
  let detailY = carteY + 322;
  ctx.font = '600 28px Cairo, "IBM Plex Sans Arabic", sans-serif';
  for (const detail of donnees.detailsAr.slice(0, 3)) {
    dessinerRectArrondi(ctx, 150, detailY - 28, 780, 56, 18);
    ctx.fillStyle = 'rgba(10, 15, 12, 0.28)';
    ctx.fill();
    ctx.fillStyle = '#eef4ef';
    ctx.fillText(detail, 540, detailY);
    detailY += 72;
  }

  // التذييل الرسمي للتطبيق
  ctx.strokeStyle = 'rgba(255, 254, 248, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, 916);
  ctx.lineTo(930, 916);
  ctx.stroke();

  ctx.fillStyle = '#e3c98f';
  ctx.font = '800 30px Cairo, "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('بوصلة العلوم · باك علوم تجريبية الجزائر', 540, 962);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function partagerOuTelechargerCarte(
  donnees: DonneesCartePartage,
  nomFichier = 'bousala-al-ouloum-result.png',
): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const blob = await genererCartePartageBlob(donnees);
    if (!blob) return 'error';

    const fichier = new File([blob], nomFichier, { type: 'image/png' });
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };

    if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [fichier] }))) {
      try {
        await nav.share({
          title: 'بوصلة العلوم — نتيجتي اليوم',
          text: `${donnees.titreAr}: ${donnees.scorePrincipal} · بوصلة العلوم`,
          files: [fichier],
        });
        return 'shared';
      } catch (err) {
        // إذا ألغى المستخدم نافذة المشاركة لا نعتبرها خطأً بل نسقط للتحميل إن لم يكن AbortError
        if (err instanceof DOMException && err.name === 'AbortError') {
          return 'shared';
        }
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
