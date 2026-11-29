// بيانات ومحرّك محاكاة «مختبر الفضول التفاعلي» — تجربتان تفاعليتان لكل وحدة (11 وحدة × 2 = 22 تجربة).
// كل تجربة قابلة للتحكم المباشر من طرف التلميذ (شروط تجريبية + منزلق متغيّر) مع حساب فوري للنتائج والملاحظة.

export type TypeVisuelLabo =
  | 'courbe-double'
  | 'cellule-mecanisme'
  | 'electrophorese'
  | 'oscilloscope'
  | 'coupe-geologie'
  | 'phase-pt'
  | 'pyramide-flux';

export interface ConditionLabo {
  id: string;
  label: string;
}

export interface ResultatSimulation {
  /** القيمة الأساسية المعروضة على المنحنى أو المخطط (0..100) */
  valeurA: number;
  labelA: string;
  uniteA: string;
  /** القيمة الثانوية المقارنة (0..100) */
  valeurB: number;
  labelB: string;
  uniteB: string;
  /** وسم الحالة المختصر فوق المخطط */
  badge: string;
  /** نغمة الحالة */
  ton: 'forest' | 'gold' | 'clay';
  /** ملاحظة فورية تتغيّر مع كل حركة للمنزلق أو الشرط */
  observation: string;
  /** الاستنتاج العلمي المختصر */
  conclusion: string;
  /** معامل بصري إضافي (مثل موقع البقعة -100..+100 أو زاوية أو عمق) */
  extra?: number;
}

export interface ExperienceLabo {
  id: string;
  uniteId: string;
  uniteNum: number;
  uniteTitre: string;
  titre: string;
  questionCuriosite: string;
  visuel: TypeVisuelLabo;
  conditions: ConditionLabo[];
  sliderLabel: string;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  sliderDefaut: number;
  sliderUnite: string;
  /** سؤال تحقّق سريع بلمسة واحدة */
  quizQuestion: string;
  quizOptions: string[];
  quizBonneIndex: number;
  quizExplication: string;
  simuler: (conditionId: string, valeur: number) => ResultatSimulation;
}

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v)));

export const EXPERIENCES_LABO: ExperienceLabo[] = [
  // ── الوحدة 1: تركيب البروتين ─────────────────────────────────────────────
  {
    id: 'u1-transcription',
    uniteId: 'u1',
    uniteNum: 1,
    uniteTitre: 'تركيب البروتين',
    titre: 'تأثير الألفا-أمانيتين على الاستنساخ',
    questionCuriosite: 'ماذا يحدث لتركيب البروتين إذا أوقفنا إنزيم ARN بوليميراز داخل النواة؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'temoin', label: 'وسط شاهد (بلا مثبّط)' },
      { id: 'amanitine', label: 'إضافة ألفا-أمانيتين' },
    ],
    sliderLabel: 'تركيز الألفا-أمانيتين',
    sliderMin: 0,
    sliderMax: 100,
    sliderStep: 10,
    sliderDefaut: 60,
    sliderUnite: '%',
    quizQuestion: 'لماذا ينخفض تركيب البروتين عند إضافة الألفا-أمانيتين رغم سلامة الريبوزومات؟',
    quizOptions: [
      'لأنّه يثبّط ARN بوليميراز فيتوقّف تركيب ARNm الحامل للمعلومة',
      'لأنّه يفكّك الأحماض الأمينية في الهيولى مباشرة',
      'لأنّه يمنع خروج ADN من النواة',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'الألفا-أمانيتين يثبّط إنزيم ARN بوليميراز فيتوقّف الاستنساخ وينعدم ARNm؛ وغياب النسخة يوقف الترجمة تلقائيًّا.',
    simuler: (cond, val) => {
      if (cond === 'temoin') {
        return {
          valeurA: 94,
          labelA: 'دمج اليوراسيل (ARNm)',
          uniteA: '%',
          valeurB: 90,
          labelB: 'تركيب البروتين',
          uniteB: '%',
          badge: 'استنساخ وترجمة طبيعيان',
          ton: 'forest',
          observation:
            'في الوسط الشاهد، ينشط إنزيم ARN بوليميراز فتُركّب جزيئات ARNm بوفرة وتُترجم في الهيولى إلى بروتينات.',
          conclusion: 'تركيب البروتين يتطلّب أوّلًا استنساخ المعلومة الوراثية إلى ARNm.',
        };
      }
      const arnm = clamp(95 - val * 0.92, 3, 95);
      const prot = clamp(arnm * 0.94, 4, 92);
      return {
        valeurA: arnm,
        labelA: 'دمج اليوراسيل (ARNm)',
        uniteA: '%',
        valeurB: prot,
        labelB: 'تركيب البروتين',
        uniteB: '%',
        badge: val >= 70 ? 'توقّف شبه تام للاستنساخ' : val > 20 ? 'انخفاض متدرّج في ARNm' : 'تأثير خفيف',
        ton: val >= 50 ? 'clay' : 'gold',
        observation:
          val === 0
            ? 'التركيز منعدم (0%)؛ الاستنساخ يسير بصورة طبيعية.'
            : `عند تركيز ${val}% من الألفا-أمانيتين، يهبط تركيب ARNm إلى ${arnm}% فيتراجع تركيب البروتين معه إلى ${prot}%.`,
        conclusion: 'الألفا-أمانيتين يثبّط إنزيم ARN بوليميراز نوعيًّا، مما يثبت أنّ ARNm وسيط ضروري للترجمة.',
      };
    },
  },
  {
    id: 'u1-mutation',
    uniteId: 'u1',
    uniteNum: 1,
    uniteTitre: 'تركيب البروتين',
    titre: 'أثر الطفرة الوراثية على السلسلة الببتيدية',
    questionCuriosite: 'هل كلّ تغيير في قاعدة واحدة من ADN يغيّر البروتين الناتج؟',
    visuel: 'cellule-mecanisme',
    conditions: [
      { id: 'normal', label: 'رامزة طبيعية (UUU → Phe)' },
      { id: 'silencieuse', label: 'طفرة صامتة (UUC → Phe)' },
      { id: 'fauxsens', label: 'طفرة مغلوطة (UUA → Leu)' },
      { id: 'nonsens', label: 'رامزة توقّف (UAA)' },
    ],
    sliderLabel: 'تقدّم الريبوزوم على ARNm',
    sliderMin: 1,
    sliderMax: 5,
    sliderStep: 1,
    sliderDefaut: 4,
    sliderUnite: 'رامزات',
    quizQuestion: 'ما سبب بقاء البروتين وظيفيًّا في حالة الطفرة الصامتة؟',
    quizOptions: [
      'لأنّ الشفرة الوراثية مترادفة: عدّة رامزات تشفّر لنفس الحمض الأميني',
      'لأنّ الريبوزوم يتجاهل الرامزة المتغيّرة',
      'لأنّ الطفرة الصامتة تحدث في الهيولى فقط',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'الرامزتان UUU و UUC تشفّران معًا للفينيل ألانين (Phe)، فتبقى السلسلة الببتيدية مطابقة تمامًا للأصل.',
    simuler: (cond, val) => {
      if (cond === 'nonsens') {
        const longueur = Math.min(val, 2);
        return {
          valeurA: longueur * 20,
          labelA: 'طول السلسلة الناتجة',
          uniteA: '%',
          valeurB: 10,
          labelB: 'النشاط الوظيفي',
          uniteB: '%',
          badge: 'توقّف مبكّر للترجمة (بروتين ناقص)',
          ton: 'clay',
          observation: `الريبوزوم يتوقّف فجأة عند الرامزة UAA (توقّف)، فتتحرّر سلسلة قصيرة (${longueur} أحماض فقط) غير وظيفية.`,
          conclusion: 'ظهور رامزة توقّف مبكّرة يقطع الترجمة وينتج بروتينًا مبتورًا يفقد وظيفته.',
          extra: 1,
        };
      }
      if (cond === 'fauxsens') {
        return {
          valeurA: val * 20,
          labelA: 'طول السلسلة الناتجة',
          uniteA: '%',
          valeurB: 35,
          labelB: 'النشاط الوظيفي',
          uniteB: '%',
          badge: 'استبدال حمض أميني واحد',
          ton: 'gold',
          observation: `الترجمة تكتمل (${val} أحماض أمينية) لكن تغيّر Phe إلى Leu قد يغيّر انطواء البروتين ويضعف نشاطه.`,
          conclusion: 'الطفرة المغلوطة تبدّل حمضًا أمينيًّا واحدًا، وقد تؤثّر على البنية الفراغية والوظيفة.',
          extra: 2,
        };
      }
      return {
        valeurA: val * 20,
        labelA: 'طول السلسلة الناتجة',
        uniteA: '%',
        valeurB: 100,
        labelB: 'النشاط الوظيفي',
        uniteB: '%',
        badge: cond === 'silencieuse' ? 'طفرة صامتة · نفس البروتين' : 'ترجمة طبيعية سليمة',
        ton: 'forest',
        observation:
          cond === 'silencieuse'
            ? `رغم تغيّر القاعدة (UUC بدل UUU)، يُدمج نفس الحمض الأميني (Phe) ويبقى البروتين وظيفيًّا 100%.`
            : `الريبوزوم يقرأ ${val} رامزات بانتظام ويربط الأحماض الأمينية بروابط ببتيدية.`,
        conclusion: 'ترادف الشفرة الوراثية يحمي البروتين أحيانًا من أثر الاستبدال القاعدي.',
        extra: 0,
      };
    },
  },

  // ── الوحدة 2: البنية والوظيفة ────────────────────────────────────────────
  {
    id: 'u2-anfinsen',
    uniteId: 'u2',
    uniteNum: 2,
    uniteTitre: 'البنية والوظيفة',
    titre: 'تجربة أنفينسن: طيّ البروتين واسترجاع الوظيفة',
    questionCuriosite: 'هل يستطيع البروتين استعادة شكله الفراغي ووظيفته بعد تفكيك روابطه؟',
    visuel: 'cellule-mecanisme',
    conditions: [
      { id: 'natif', label: 'إنزيم طبيعي (بنية ثالثية)' },
      { id: 'denature', label: 'إضافة اليوريا + ميركابتوإيثانول' },
      { id: 'renature', label: 'إزالة المادتين (غسيل)' },
      { id: 'desordre', label: 'إزالة الميركابتوإيثانول فقط' },
    ],
    sliderLabel: 'سلامة الجسور الكبريتية (S–S)',
    sliderMin: 0,
    sliderMax: 100,
    sliderStep: 10,
    sliderDefaut: 100,
    sliderUnite: '%',
    quizQuestion: 'ما الدليل الحاسم الذي أثبتته تجربة أنفينسن؟',
    quizOptions: [
      'تسلسل الأحماض الأمينية يحدّد تلقائيًّا البنية الفراغية وبالتالي الوظيفة',
      'اليوريا تدمّر الروابط الببتيدية نهائيًّا',
      'البروتين يحتفظ بوظيفته حتى وهو خيط مفرود بلا انطواء',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'عند إزالة اليوريا والمركابتوإيثانول، أعاد الريبونوكلياز تشكيل جسوره الصحيحة تلقائيًّا واستعاد 100% من نشاطه.',
    simuler: (cond, val) => {
      if (cond === 'denature') {
        const bridges = Math.min(val, 15);
        return {
          valeurA: bridges,
          labelA: 'البنية الفراغية السليمة',
          uniteA: '%',
          valeurB: 0,
          labelB: 'النشاط الإنزيمي',
          uniteB: '%',
          badge: 'تخريب البنية (فقدان الوظيفة)',
          ton: 'clay',
          observation:
            'تتفكّك الجسور الكبريتية والروابط الضعيفة فيصبح الإنزيم خيطًا ممدّدًا وينعدم نشاطه تمامًا (0%).',
          conclusion: 'فقدان البنية الفراغية المحدّدة يؤدّي مباشرة إلى فقدان الوظيفة البيولوجية.',
          extra: 1,
        };
      }
      if (cond === 'desordre') {
        return {
          valeurA: 25,
          labelA: 'البنية الفراغية السليمة',
          uniteA: '%',
          valeurB: 8,
          labelB: 'النشاط الإنزيمي',
          uniteB: '%',
          badge: 'انطواء عشوائي (جسور في مواضع خاطئة)',
          ton: 'gold',
          observation:
            'تتشكّل الجسور الكبريتية في وجود اليوريا بطريقة عشوائية خاطئة، فيبقى الإنزيم شبه عاجز (8%).',
          conclusion: 'المواضع الدقيقة للروابط بين الجذور هي التي تحدّد الشكل الوظيفي الصحيح.',
          extra: 2,
        };
      }
      const struct = cond === 'renature' ? clamp(val * 0.96, 15, 98) : clamp(val, 20, 100);
      const act = clamp(struct > 60 ? struct : struct * 0.4, 0, 100);
      return {
        valeurA: struct,
        labelA: 'البنية الفراغية السليمة',
        uniteA: '%',
        valeurB: act,
        labelB: 'النشاط الإنزيمي',
        uniteB: '%',
        badge: cond === 'renature' ? 'استرجاع تلقائي للبنية والوظيفة' : 'بنية فراغية وظيفية',
        ton: act >= 75 ? 'forest' : 'gold',
        observation:
          cond === 'renature'
            ? `بعد غسل المادتين ومع تكوّن ${struct}% من الجسور الصحيحة، يسترجع البروتين نشاطه (${act}%).`
            : `عند سلامة ${struct}% من الجسور، يحافظ الإنزيم على شكله الفراغي ونشاطه (${act}%).`,
        conclusion: 'المعلومة اللازمة للانطواء الوظيفي مشفّرة في ترتيب الأحماض الأمينية نفسه.',
        extra: 0,
      };
    },
  },
  {
    id: 'u2-electrophorese',
    uniteId: 'u2',
    uniteNum: 2,
    uniteTitre: 'البنية والوظيفة',
    titre: 'الهجرة الكهربائية للأحماض الأمينية حسب pH',
    questionCuriosite: 'لماذا يتّجه الحمض الأميني تارة نحو القطب الموجب وتارة نحو السالب؟',
    visuel: 'electrophorese',
    conditions: [
      { id: 'neutre', label: 'ألانين (متعادل · pHi = 6)' },
      { id: 'acide', label: 'غلوتاميك (حامضي · pHi = 3.2)' },
      { id: 'basique', label: 'ليزين (قاعدي · pHi = 9.7)' },
    ],
    sliderLabel: 'درجة حموضة الوسط (pH)',
    sliderMin: 1,
    sliderMax: 13,
    sliderStep: 0.5,
    sliderDefaut: 6,
    sliderUnite: 'pH',
    quizQuestion: 'أين تهاجر بقعة حمض أميني عندما يكون pH الوسط أكبر من pHi الخاصّ به؟',
    quizOptions: [
      'نحو القطب الموجب (+) لأنّ شحنته الإجمالية تصبح سالبة',
      'نحو القطب السالب (−) لأنّه يكتسب بروتونات',
      'يبقى في المنتصف دون حركة',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'عندما يكون pH > pHi يسلك الحمض الأميني سلوك حمض (يفقد H⁺) فيشحن سلبًا ويهاجر نحو القطب الموجب (+).',
    simuler: (cond, ph) => {
      const phi = cond === 'acide' ? 3.2 : cond === 'basique' ? 9.7 : 6.0;
      const diff = ph - phi; // >0 => سالب => يهاجر نحو + (يمين)، <0 => موجب => نحو - (يسار)
      const pos = clamp(50 + diff * 8, 8, 92);
      const charge = Math.abs(diff) <= 0.4 ? 0 : diff > 0 ? -1 : 1;
      const chargeLabel = charge === 0 ? 'متعادل (0)' : charge > 0 ? 'موجب (+)' : 'سالب (−)';
      return {
        valeurA: pos,
        labelA: 'موضع الهجرة على الشريط',
        uniteA: '%',
        valeurB: Math.round(phi * 10) / 10,
        labelB: 'قيمة pHi المرجعية',
        uniteB: 'pH',
        badge:
          charge === 0
            ? 'نقطة التعادل الكهربائي (لا يهاجر)'
            : charge > 0
              ? 'هجرة نحو القطب السالب (−)'
              : 'هجرة نحو القطب الموجب (+)',
        ton: charge === 0 ? 'forest' : 'gold',
        observation:
          charge === 0
            ? `بما أنّ pH (${ph}) ≈ pHi (${phi})، تتعادل الشحنات ويبقى الحمض الأميني في خطّ الانطلاق (${chargeLabel}).`
            : charge > 0
              ? `بما أنّ pH (${ph}) < pHi (${phi})، يكتسب الحمض الأميني H⁺ فيشحن إيجابًا ويهاجر نحو القطب السالب (−).`
              : `بما أنّ pH (${ph}) > pHi (${phi})، يفقد الحمض الأميني H⁺ فيشحن سلبًا ويهاجر نحو القطب الموجب (+).`,
        conclusion: 'الأحماض الأمينية مركّبات حمقلية تتغيّر شحنتها الكهربائية حسب pH الوسط مقارنة بـ pHi.',
        extra: pos,
      };
    },
  },

  // ── الوحدة 3: النشاط الإنزيمي ────────────────────────────────────────────
  {
    id: 'u3-temp-ph',
    uniteId: 'u3',
    uniteNum: 3,
    uniteTitre: 'النشاط الإنزيمي',
    titre: 'تأثير درجة الحرارة و pH على الموقع الفعّال',
    questionCuriosite: 'ما الفرق بين توقّف الإنزيم في البرد الشديد وتوقّفه في الحرارة المرتفعة؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'temp', label: 'التحكّم بدرجة الحرارة (°C)' },
      { id: 'ph', label: 'التحكّم بدرجة الحموضة (pH)' },
    ],
    sliderLabel: 'الشرط المختار (0–80 °C أو 1–13 pH)',
    sliderMin: 0,
    sliderMax: 80,
    sliderStep: 5,
    sliderDefaut: 35,
    sliderUnite: '°C',
    quizQuestion: 'ماذا يحدث للإنزيم إذا برّدناه إلى 4°C ثمّ أعدناه إلى 37°C؟',
    quizOptions: [
      'يستعيد نشاطه الكامل لأنّ البرودة تثبّط الحركة فقط دون تخريب البنية',
      'يفقد نشاطه نهائيًّا بسبب تكسّر الروابط الكبريتية',
      'يتضاعف تركيزه في الوسط',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'الحرارة المنخفضة تثبّط النشاط عكسيًّا (قلة التصادمات)، بينما الحرارة المرتفعة (>60°C) تخرب البنية الفراغية بشكل غير عكوس.',
    simuler: (cond, val) => {
      if (cond === 'ph') {
        const ph = Math.max(1, Math.min(13, Math.round((1 + (val / 80) * 12) * 10) / 10));
        const dist = Math.abs(ph - 7);
        const activite = clamp(100 * Math.exp(-(dist * dist) / 6));
        const intact = clamp(100 - dist * 14, 15, 100);
        return {
          valeurA: activite,
          labelA: 'سرعة التفاعل الإنزيمي',
          uniteA: '%',
          valeurB: intact,
          labelB: 'ملاءمة شحنة الموقع الفعّال',
          uniteB: '%',
          badge: dist <= 1 ? `pH أمثل (${ph})` : `pH = ${ph} (تغيّر شحنة الجذور)`,
          ton: activite >= 75 ? 'forest' : activite >= 30 ? 'gold' : 'clay',
          observation:
            dist <= 1
              ? `عند pH = ${ph}، تكون شحنة جذور الموقع الفعّال مثالية لتثبيت الركيزة وتحفيزها (${activite}%).`
              : `عند pH = ${ph}، تتغيّر الحالة الكهربائية لجذور الأحماض الأمينية فيضعف ارتباط الركيزة (${activite}%).`,
          conclusion: 'لكل إنزيم درجة pH مثلى تحافظ على الحالة الأيونية المناسبة لموقعه الفعّال.',
        };
      }
      // درجة الحرارة (0..80 °C)
      let activite: number;
      let intact: number;
      if (val <= 37) {
        activite = clamp(5 + (val / 37) * 95);
        intact = 100;
      } else if (val <= 55) {
        activite = clamp(100 - ((val - 37) / 18) * 75);
        intact = clamp(100 - ((val - 37) / 18) * 65);
      } else {
        activite = clamp(25 - ((val - 55) / 25) * 25, 0, 25);
        intact = clamp(35 - ((val - 55) / 25) * 35, 0, 35);
      }
      return {
        valeurA: activite,
        labelA: 'سرعة التفاعل الإنزيمي',
        uniteA: '%',
        valeurB: intact,
        labelB: 'سلامة البنية الفراغية',
        uniteB: '%',
        badge:
          val <= 15
            ? 'تثبيط عكوس بالبرودة'
            : val <= 42
              ? 'مجال الحرارة المثلى (~37°C)'
              : 'تخريب حراري غير عكوس',
        ton: val >= 30 && val <= 42 ? 'forest' : val > 50 ? 'clay' : 'gold',
        observation:
          val <= 15
            ? `عند ${val}°C تكون البنية سليمة (${intact}%) لكن حركة الجزيئات بطيئة جدًّا (${activite}%).`
            : val <= 42
              ? `عند ${val}°C تبلغ التصادمات الفعّالة ذروتها مع بنية سليمة (${activite}%).`
              : `عند ${val}°C تتكسّر الروابط الضعيفة ويتشوّه الموقع الفعّال (${intact}%) فينهار النشاط (${activite}%).`,
        conclusion: 'البرودة تثبّط الإنزيم عكسيًّا، أمّا الحرارة المرتفعة فتخرّب بنيته الفراغية نهائيًّا.',
      };
    },
  },
  {
    id: 'u3-michaelis',
    uniteId: 'u3',
    uniteNum: 3,
    uniteTitre: 'النشاط الإنزيمي',
    titre: 'تشبّع الإنزيم والتثبيط التنافسي (Vmax)',
    questionCuriosite: 'هل يمكن لزيادة تركيز الركيزة أن تتغلّب على المثبّط التنافسي؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'sans', label: 'إنزيم حرّ (بلا مثبّط)' },
      { id: 'competitif', label: 'مثبّط تنافسي (يشبه الركيزة)' },
      { id: 'noncomp', label: 'مثبّط غير تنافسي' },
    ],
    sliderLabel: 'تركيز الركيزة [S]',
    sliderMin: 0,
    sliderMax: 100,
    sliderStep: 5,
    sliderDefaut: 40,
    sliderUnite: 'mM',
    quizQuestion: 'لماذا تثبت السرعة الابتدائية عند قيمة قصوى Vmax رغم الاستمرار في زيادة [S]؟',
    quizOptions: [
      'بسبب تشبّع جميع المواقع الفعّالة لجزيئات الإنزيم بالركيزة',
      'لأنّ الإنزيم يُستهلك تمامًا أثناء التفاعل',
      'لأنّ الركيزة تتحوّل إلى مثبّط حراري',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'عند تراكيز مرتفعة من [S] تصبح كل جزيئات الإنزيم مرتبطة على شكل معقّدات ES، فتبلغ السرعة حدّها الأقصى Vmax.',
    simuler: (cond, s) => {
      const vSans = clamp((100 * s) / (15 + s));
      if (cond === 'sans') {
        return {
          valeurA: vSans,
          labelA: 'السرعة الابتدائية (Vi)',
          uniteA: '% Vmax',
          valeurB: clamp((100 * s) / (15 + s)),
          labelB: 'نسبة تشبّع المواقع الفعّالة',
          uniteB: '%',
          badge: s >= 70 ? 'تشبّع المواقع الفعّالة (Vmax)' : 'تزايد السرعة مع [S]',
          ton: 'forest',
          observation:
            s >= 70
              ? `عند [S] = ${s} mM، تتشبّع معظم المواقع الفعّالة فتقترب السرعة من الذروة (${vSans}%).`
              : `زيادة [S] إلى ${s} mM ترفع احتمال تشكّل المعقّد ES فتبلغ السرعة ${vSans}%.`,
          conclusion: 'تتشبّع جزيئات الإنزيم بالركيزة عند التراكيز المرتفعة، فتثبت السرعة عند Vmax.',
        };
      }
      if (cond === 'competitif') {
        const vComp = clamp((100 * s) / (55 + s));
        return {
          valeurA: vComp,
          labelA: 'السرعة بوجود المثبّط التنافسي',
          uniteA: '% Vmax',
          valeurB: vSans,
          labelB: 'سرعة الشاهد للمقارنة',
          uniteB: '% Vmax',
          badge: s >= 85 ? 'الركيزة تتغلّب على التنافس' : 'تنافس على الموقع الفعّال',
          ton: s >= 80 ? 'forest' : 'gold',
          observation:
            s >= 80
              ? `مع وفرة الركيزة (${s} mM)، تُزاح جزيئات المثبّط وتعود السرعة للارتفاع نحو Vmax (${vComp}%).`
              : `المثبّط ينافس الركيزة على الموقع الفعّال، فتتراجع السرعة إلى ${vComp}% بدل ${vSans}%.`,
          conclusion: 'المثبّط التنافسي يشغل الموقع الفعّال مؤقّتًا، ويمكن التغلّب عليه برفع تركيز الركيزة.',
        };
      }
      const vNon = clamp((52 * s) / (15 + s));
      return {
        valeurA: vNon,
        labelA: 'السرعة بوجود مثبّط غير تنافسي',
        uniteA: '% Vmax',
        valeurB: vSans,
        labelB: 'سرعة الشاهد للمقارنة',
        uniteB: '% Vmax',
        badge: 'انخفاض دائم في Vmax',
        ton: 'clay',
        observation: `حتى عند رفع [S] إلى ${s} mM، لا تتجاوز السرعة ${vNon}% لأنّ المثبّط يعطّل جزءًا من الإنزيمات خارج الموقع الفعّال.`,
        conclusion: 'المثبّط غير التنافسي يخفض السرعة القصوى Vmax ولا يُزال بزيادة الركيزة.',
      };
    },
  },

  // ── الوحدة 4: الدفاع عن الذات ────────────────────────────────────────────
  {
    id: 'u4-antigene',
    uniteId: 'u4',
    uniteNum: 4,
    uniteTitre: 'الدفاع عن الذات',
    titre: 'الذاكرة المناعية: استجابة أولية مقابل ثانوية',
    questionCuriosite: 'لماذا تكون الاستجابة عند التماس الثاني مع نفس المستضد أسرع وأقوى بكثير؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'primaire', label: 'تماس أوّل مع المستضد A' },
      { id: 'secondaire', label: 'تماس ثانٍ مع نفس المستضد A' },
      { id: 'autre', label: 'تماس مع مستضد مختلف B' },
    ],
    sliderLabel: 'الزمن بعد دخول المستضد',
    sliderMin: 0,
    sliderMax: 24,
    sliderStep: 2,
    sliderDefaut: 10,
    sliderUnite: 'يوم',
    quizQuestion: 'أيّ خلايا مسؤولة مباشرة عن السرعة والقوّة في الاستجابة الثانوية؟',
    quizOptions: [
      'اللمفاويات ذات الذاكرة (LBm) المتشكّلة خلال التماس الأوّل',
      'الكريات الحمراء الحاملة للهيموغلوبين',
      'الخلايا البالعة غير النوعية وحدها',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'اللمفاويات ذات الذاكرة تكون أكثر عددًا وجاهزة للتمايز السريع إلى بلازموسيت منتجة لكميات ضخمة من الأجسام المضادة.',
    simuler: (cond, jour) => {
      const primaire = jour < 6 ? 2 : clamp(45 * Math.exp(-Math.pow((jour - 14) / 6, 2)));
      if (cond === 'secondaire') {
        const sec = jour < 2 ? 6 : clamp(98 * Math.exp(-Math.pow((jour - 8) / 8, 2)));
        return {
          valeurA: sec,
          labelA: 'أجسام مضادة ضدّ A (ثانوية)',
          uniteA: 'و.إ',
          valeurB: primaire,
          labelB: 'مقارنة بالاستجابة الأولية',
          uniteB: 'و.إ',
          badge: 'استجابة ثانوية سريعة وقوية',
          ton: 'forest',
          observation: `في اليوم ${jour}، تبلغ الأجسام المضادة ${sec} و.إ (مقابل ${primaire} في الأولية) بفضل تنشيط خلايا الذاكرة LBm.`,
          conclusion: 'الذاكرة المناعية نوعية: تجعل الردّ الثاني أسرع زمنًا وأغزر إنتاجًا وأطول مدّة.',
        };
      }
      if (cond === 'autre') {
        const b = jour < 6 ? 2 : clamp(42 * Math.exp(-Math.pow((jour - 14) / 6, 2)));
        return {
          valeurA: b,
          labelA: 'أجسام مضادة ضدّ B',
          uniteA: 'و.إ',
          valeurB: 0,
          labelB: 'تنشيط ذاكرة المستضد A',
          uniteB: '%',
          badge: 'استجابة أولية (الذاكرة نوعية)',
          ton: 'gold',
          observation: `ذاكرة المستضد A لا تتعرّف على المستضد B، فيبدأ الجسم استجابة أولية بطيئة من الصفر (${b} و.إ في اليوم ${jour}).`,
          conclusion: 'الذاكرة المناعية نوعية تمامًا تجاه المستضد الذي حرّض تشكّلها فقط.',
        };
      }
      return {
        valeurA: primaire,
        labelA: 'أجسام مضادة ضدّ A (أولية)',
        uniteA: 'و.إ',
        valeurB: jour >= 6 ? clamp((jour - 4) * 5, 10, 80) : 10,
        labelB: 'تشكّل خلايا الذاكرة',
        uniteB: '%',
        badge: jour < 6 ? 'مرحلة الانتقاء والتكاثر' : 'إنتاج معتدل وتخزين الذاكرة',
        ton: 'forest',
        observation:
          jour < 6
            ? `اليوم ${jour}: فترة كمون يتمّ فيها التعرّف، الانتقاء اللمفاوي، والتكاثر قبل إفراز الأجسام المضادة.`
            : `اليوم ${jour}: إفراز معتدل للأجسام المضادة (${primaire} و.إ) مع الاحتفاظ بخلايا ذاكرة LBm.`,
        conclusion: 'الاستجابة الأولية أبطأ وأضعف، لكنها تبني رصيد الذاكرة المناعية للمستقبل.',
      };
    },
  },
  {
    id: 'u4-ltc',
    uniteId: 'u4',
    uniteNum: 4,
    uniteTitre: 'الدفاع عن الذات',
    titre: 'التعرّف المزدوج وتخريب الخلايا المصابة (LTc)',
    questionCuriosite: 'متى تُطلق اللمفاوية السامّة LTc بروتين البرفورين لتخريب خلية مستهدفة؟',
    visuel: 'cellule-mecanisme',
    conditions: [
      { id: 'match', label: 'نفس السلالة CMH + فيروس A' },
      { id: 'saine', label: 'خلية سليمة (بلا فيروس)' },
      { id: 'autreVirus', label: 'نفس CMH + فيروس B' },
      { id: 'autreCmh', label: 'سلالة أخرى (CMH مختلف) + فيروس A' },
    ],
    sliderLabel: 'مدة التماس بين LTc والخلية',
    sliderMin: 0,
    sliderMax: 60,
    sliderStep: 10,
    sliderDefaut: 40,
    sliderUnite: 'دقيقة',
    quizQuestion: 'ما الشرطان المتلازمان لتخريب خلية مصابة بواسطة LTc؟',
    quizOptions: [
      'عرض نفس البيبتيد المستضدي على نفس جزيئة CMH-I (تعرّف مزدوج)',
      'وجود الفيروس وحده بغضّ النظر عن CMH',
      'وجود أجسام مضادة حرة في الدم',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'مستقبل TCR للخلية LTc يتطلّب تكاملًا مزدوجًا مع CMH الذات والبيبتيد المستضدي معًا لتحرير البرفورين.',
    simuler: (cond, min) => {
      if (cond === 'match') {
        const lyse = clamp((min / 60) * 96);
        const perf = clamp((min / 50) * 100);
        return {
          valeurA: lyse,
          labelA: 'نسبة انحلال الخلايا المصابة',
          uniteA: '%',
          valeurB: perf,
          labelB: 'إفراز البرفورين والقنوات',
          uniteB: '%',
          badge: 'تعرّف مزدوج ناجح ← انحلال الخلية',
          ton: 'forest',
          observation: `خلال ${min} دقيقة، يتحقّق التعرّف المزدوج فتفرز LTc البرفورين (${perf}%) فتتشكل قنوات تدخل الماء وتنحلّ ${lyse}% من الخلايا.`,
          conclusion: 'تخريب الخلايا المصابة يتطلّب تعرّفًا مزدوجًا لـ TCR مع CMH-I الذات والبيبتيد الفيروسي.',
          extra: 0,
        };
      }
      return {
        valeurA: 3,
        labelA: 'نسبة انحلال الخلايا',
        uniteA: '%',
        valeurB: 0,
        labelB: 'إفراز البرفورين',
        uniteB: '%',
        badge:
          cond === 'saine'
            ? 'خلية ذات سليمة (محميّة)'
            : cond === 'autreVirus'
              ? 'بيبتيد غير مطابق (لا تعرّف)'
              : 'CMH مختلف (غياب التعرّف المزدوج)',
        ton: cond === 'saine' ? 'gold' : 'clay',
        observation:
          cond === 'saine'
            ? 'لا يوجد بيبتيد فيروسي معروض؛ تتحقّق LTc من سلامة الذات ولا تفرز البرفورين.'
            : cond === 'autreVirus'
              ? 'البيبتيد الفيروسي B لا يتكامل مع مستقبل TCR النوعي للفيروس A، فلا يحدث تخريب.'
              : 'رغم وجود نفس الفيروس A، اختلاف CMH-I يمنع التعرّف المزدوج فتبقى الخلية دون انحلال.',
        conclusion: 'LTc لا تخرّب إلّا الخلايا التي تحمل معًا CMH-I الذات والبيبتيد المستضدي النوعي.',
        extra: 1,
      };
    },
  },

  // ── الوحدة 5: الاتصال العصبي ─────────────────────────────────────────────
  {
    id: 'u5-potentiel',
    uniteId: 'u5',
    uniteNum: 5,
    uniteTitre: 'الاتصال العصبي',
    titre: 'كمون العمل وقانون الكلّ أو اللاشيء',
    questionCuriosite: 'كيف تتحكّم قنوات Na⁺ و K⁺ الفولطية في شكل كمون العمل؟',
    visuel: 'oscilloscope',
    conditions: [
      { id: 'normal', label: 'ليف عصبي طبيعي' },
      { id: 'ttx', label: 'إضافة TTX (غلق قنوات Na⁺)' },
      { id: 'tea', label: 'إضافة TEA (غلق قنوات K⁺)' },
    ],
    sliderLabel: 'شدّة التنبيه الكهربائي',
    sliderMin: 0,
    sliderMax: 100,
    sliderStep: 10,
    sliderDefaut: 60,
    sliderUnite: 'و.إ',
    quizQuestion: 'ما الذي يسبّب طور زوال الاستقطاب السريع (+30 mV) في الليف العصبي؟',
    quizOptions: [
      'انفتاح قنوات Na⁺ الفولطية وتدفّق Na⁺ نحو داخل الليف',
      'خروج شوارد K⁺ عبر قنوات التسرب',
      'توقّف مضخّة Na⁺/K⁺ تمامًا',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'بلوغ العتبة يفتح قنوات Na⁺ الفولطية، فيدخل Na⁺ بكثافة مقلبًا الاستقطاب إلى +30 mV؛ وغلقه بالـ TTX يمنع كمون العمل.',
    simuler: (cond, intensite) => {
      const seuil = intensite >= 40;
      if (cond === 'ttx') {
        return {
          valeurA: -70,
          labelA: 'ذروة الكمون المسجّل',
          uniteA: 'mV',
          valeurB: 0,
          labelB: 'تدفّق Na⁺ الداخلي',
          uniteB: '%',
          badge: 'غياب كمون العمل (Na⁺ مغلقة)',
          ton: 'clay',
          observation: `رغم شدّة تنبيه ${intensite} و.إ، يمنع الـ TTX انفتاح قنوات Na⁺ الفولطية فيبقى الغشاء في كمون الراحة (−70 mV).`,
          conclusion: 'زوال الاستقطاب ناتج حصريًّا عن التدفق الداخلي لشوارد Na⁺ عبر القنوات الفولطية.',
          extra: 0, // خط مسطح
        };
      }
      if (!seuil) {
        return {
          valeurA: -62,
          labelA: 'ذروة الكمون المسجّل',
          uniteA: 'mV',
          valeurB: 10,
          labelB: 'فتح القنوات الفولطية',
          uniteB: '%',
          badge: 'تنبيه دون العتبة (لا كمون عمل)',
          ton: 'gold',
          observation: `الشدّة ${intensite} و.إ أصغر من العتبة (40 و.إ)، فتُسجَّل هزّة محلية ضعيفة دون تولّد كمون عمل.`,
          conclusion: 'الليف العصبي يخضع لقانون الكلّ أو اللاشيء: لا يتولّد كمون عمل إلّا ببلوغ العتبة.',
          extra: 1, // هزة صغيرة
        };
      }
      if (cond === 'tea') {
        return {
          valeurA: 30,
          labelA: 'ذروة الكمون المسجّل',
          uniteA: 'mV',
          valeurB: 15,
          labelB: 'سرعة عودة الاستقطاب (K⁺)',
          uniteB: '%',
          badge: 'زوال استقطاب مطوّل (غلق K⁺)',
          ton: 'gold',
          observation: `يحدث زوال الاستقطاب (+30 mV) طبيعيًّا، لكن الـ TEA يمنع خروج K⁺ فتتباطأ عودة الاستقطاب بشدّة.`,
          conclusion: 'عودة الاستقطاب ناتجة عن انفتاح قنوات K⁺ الفولطية وخروج شوارد K⁺.',
          extra: 3, // طور مطول
        };
      }
      return {
        valeurA: 30,
        labelA: 'ذروة الكمون المسجّل',
        uniteA: 'mV',
        valeurB: 100,
        labelB: 'سعة كمون العمل (ثابتة)',
        uniteB: '%',
        badge: 'كمون عمل كامل (+30 mV)',
        ton: 'forest',
        observation: `عند تنبيه فعّال (${intensite} و.إ ≥ العتبة)، يتولّد كمون عمل بسعة ثابتة (+30 mV) مهما زدنا الشدّة.`,
        conclusion: 'سعة كمون العمل في الليف المعزول ثابتة (+30 mV)، بينما الشدّة تُشفَّر بتواتر كمونات العمل.',
        extra: 2, // كمون عمل قياسي
      };
    },
  },
  {
    id: 'u5-synapse',
    uniteId: 'u5',
    uniteNum: 5,
    uniteTitre: 'الاتصال العصبي',
    titre: 'الإدماج العصبي (PPSE / PPSI) وتأثير المورفين',
    questionCuriosite: 'كيف يقرّر العصبون بعد المشبكي تمرير رسالة عصبية أو توقيفها؟',
    visuel: 'oscilloscope',
    conditions: [
      { id: 'ppse', label: 'مشبك تنبيهي (أستيل كولين)' },
      { id: 'ppsi', label: 'مشبك تثبيطي (GABA)' },
      { id: 'mixte', label: 'تجميع فضائي (تنبيه + تثبيط)' },
      { id: 'morphine', label: 'وجود المورفين (مسكّن ألم)' },
    ],
    sliderLabel: 'تواتر التنبيه قبل المشبكي',
    sliderMin: 10,
    sliderMax: 100,
    sliderStep: 10,
    sliderDefaut: 70,
    sliderUnite: '%',
    quizQuestion: 'ما هو الشرط لظهور كمون عمل في القطعة الابتدائية (SI) للعصبون بعد المشبكي؟',
    quizOptions: [
      'أن تبلغ محصّلة التجميع الجبري للكمونات (PPSE + PPSI) عتبة زوال الاستقطاب',
      'أن يصل تنبيه واحد ضعيف فقط',
      'أن يُفرز GABA بكمية كبيرة في الشق المشبكي',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'يدمج العصبون جبريًّا الكمونات التنبيهية والتثبيطية؛ إذا بلغت المحصّلة العتبة (−55 mV) ينطلق كمون عمل، وإلّا يبقى صامتًا.',
    simuler: (cond, freq) => {
      if (cond === 'ppsi') {
        const mv = Math.round(-70 - (freq / 100) * 14);
        return {
          valeurA: mv,
          labelA: 'الكمون بعد المشبكي',
          uniteA: 'mV',
          valeurB: 0,
          labelB: 'تواتر الرسالة الصادرة',
          uniteB: '%',
          badge: 'فرط استقطاب PPSI (دخول Cl⁻)',
          ton: 'clay',
          observation: `إفراز GABA يفتح قنوات Cl⁻ فيزداد الاستقطاب إلى ${mv} mV مبتعدًا عن العتبة (−55 mV).`,
          conclusion: 'المشبك التثبيطي يولّد PPSI يمنع وصول العصبون إلى عتبة كمون العمل.',
          extra: 4, // انخفاض تحت -70
        };
      }
      if (cond === 'morphine') {
        return {
          valeurA: -68,
          labelA: 'الكمون في عصبون الألم',
          uniteA: 'mV',
          valeurB: 8,
          labelB: 'نقل رسالة الألم للدماغ',
          uniteB: '%',
          badge: 'تثبيط إفراز المادة P (تسكين)',
          ton: 'gold',
          observation: `يرتبط المورفين بمستقبلات الأنكيفالين فيمنع تحرير المادة P، فتتلاشى رسالة الألم نحو الدماغ (${8}%).`,
          conclusion: 'المورفين يحاكي الأنكيفالين فيقلّل تحرير المبلّغ العصبي للألم داخل النخاع الشوكي.',
          extra: 1,
        };
      }
      if (cond === 'mixte') {
        const net = Math.round(-70 + (freq / 100) * 20 - 12);
        const passe = net >= -55;
        return {
          valeurA: passe ? 30 : net,
          labelA: 'محصّلة الإدماج (SI)',
          uniteA: 'mV',
          valeurB: passe ? 65 : 0,
          labelB: 'تواتر الرسالة الصادرة',
          uniteB: '%',
          badge: passe ? 'المحصّلة بلغت العتبة ← كمون عمل' : 'التثبيط ألغى التنبيه (دون العتبة)',
          ton: passe ? 'forest' : 'gold',
          observation: passe
            ? `التجميع الجبري تجاوز العتبة (−55 mV) فانطلق كمون عمل بعد مشبكي.`
            : `الكمون التثبيطي خفض المحصّلة إلى ${net} mV (أقل من −55 mV)، فلم يتولّد كمون عمل.`,
          conclusion: 'العصبون يجمع جبريًّا بين PPSE و PPSI ليقرّر تمرير السيالة من عدمه.',
          extra: passe ? 2 : 1,
        };
      }
      const net = Math.round(-70 + (freq / 100) * 26);
      const passe = net >= -55;
      return {
        valeurA: passe ? 30 : net,
        labelA: 'الكمون بعد المشبكي',
        uniteA: 'mV',
        valeurB: passe ? freq : 0,
        labelB: 'تواتر كمونات العمل',
        uniteB: '%',
        badge: passe ? 'PPSE بلغ العتبة ← كمون عمل' : 'PPSE دون العتبة',
        ton: passe ? 'forest' : 'gold',
        observation: passe
          ? `كمية الأستيل كولين الكافية (${freq}%) تفتح قنوات Na⁺ وتدفع الكمون فوق −55 mV فينطلق كمون عمل.`
          : `إفراز ضعيف (${freq}%) يعطي زوال استقطاب محلي (${net} mV) لا يكفي لبلوغ العتبة.`,
        conclusion: 'يرتفع PPSE بزيادة كمية المبلّغ التنبيهي، وعند بلوغ العتبة ينشأ كمون عمل.',
        extra: passe ? 2 : 1,
      };
    },
  },

  // ── الوحدة 6: التركيب الضوئي ─────────────────────────────────────────────
  {
    id: 'u6-hill',
    uniteId: 'u6',
    uniteNum: 6,
    uniteTitre: 'التركيب الضوئي',
    titre: 'تجربة هيل ومصدر الأكسجين في الضوء',
    questionCuriosite: 'هل يكفي الضوء وحده لإطلاق الأكسجين من الصانعات الخضراء المعزولة؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'complet', label: 'ضوء + مستقبل إلكترونات (كاشف هيل)' },
      { id: 'sansAccepteur', label: 'ضوء بدون مستقبل إلكترونات' },
      { id: 'obscurite', label: 'ظلام + مستقبل إلكترونات' },
      { id: 'dcmu', label: 'ضوء + مستقبل + مبيد DCMU' },
    ],
    sliderLabel: 'شدّة الإضاءة',
    sliderMin: 0,
    sliderMax: 100,
    sliderStep: 10,
    sliderDefaut: 80,
    sliderUnite: '%',
    quizQuestion: 'ما الذي أثبتته تجربة هيل (وروبن بالأكسجين المشع O¹⁸)؟',
    quizOptions: [
      'طرح O₂ ناتج عن التحلّل الضوئي للماء ويشترط وجود ضوء ومستقبل إلكترونات',
      'مصدر الأكسجين المنطلق هو تفكّك غاز CO₂ مباشرة',
      'إنتاج الأكسجين يستمرّ في الظلام بوجود كاشف هيل',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'يتوقّف طرح O₂ عند غياب الضوء أو غياب مستقبل الإلكترونات أو حجب السلسلة بمبيد DCMU، ومصدره هو أكسدة الماء H₂O.',
    simuler: (cond, lumiere) => {
      if (cond === 'complet' && lumiere > 0) {
        const o2 = clamp((lumiere * 98) / 100);
        const atp = clamp((lumiere * 92) / 100);
        return {
          valeurA: o2,
          labelA: 'انطلاق الأكسجين (O₂)',
          uniteA: '%',
          valeurB: atp,
          labelB: 'إرجاع المستقبل وإنتاج ATP',
          uniteB: '%',
          badge: 'أكسدة ضوئية للماء مستمرّة',
          ton: 'forest',
          observation: `بوجود إضاءة (${lumiere}%) ومستقبل الإلكترونات، يتأكسد الماء وينطلق O₂ بنسبة ${o2}% مع إرجاع المستقبل.`,
          conclusion: 'المرحلة الكيميوضوئية تتطلّب ضوءًا ومستقبلًا مؤكسِدًا للإلكترونات (طبيعيًّا NADP⁺).',
        };
      }
      return {
        valeurA: 0,
        labelA: 'انطلاق الأكسجين (O₂)',
        uniteA: '%',
        valeurB: 0,
        labelB: 'نقل الإلكترونات',
        uniteB: '%',
        badge:
          cond === 'obscurite' || lumiere === 0
            ? 'ظلام ← توقّف الأكسدة الضوئية'
            : cond === 'dcmu'
              ? 'DCMU يوقف نقل الإلكترونات'
              : 'غياب المستقبل يوقف التفاعل',
        ton: 'clay',
        observation:
          cond === 'dcmu'
            ? 'مبيد DCMU يمنع انتقال الإلكترونات من PSII إلى PSI، فيتوقّف طرح O₂ وإنتاج ATP فورًا.'
            : cond === 'sansAccepteur'
              ? 'رغم وجود الضوء، غياب مستقبل الإلكترونات يمنع استمرار أكسدة الماء فينعدم طرح O₂.'
              : 'في الظلام لا تتنبّه الأنظمة الضوئية (PSII/PSI) فيتوقّف طرح O₂.',
        conclusion: 'يتوقّف طرح O₂ فور غياب الضوء أو مستقبل الإلكترونات أو انقطاع سلسلة النقل.',
      };
    },
  },
  {
    id: 'u6-calvin',
    uniteId: 'u6',
    uniteNum: 6,
    uniteTitre: 'التركيب الضوئي',
    titre: 'حلقة كالفن: توازن APG و RuBP',
    questionCuriosite: 'ماذا يحدث لمركّبي APG و RuBP إذا قطعنا الضوء أو قطعنا CO₂ فجأة؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'equilibre', label: 'ضوء + CO₂ (توازن مستقرّ)' },
      { id: 'sansLumiere', label: 'قطع الضوء فجأة (ظلام)' },
      { id: 'sansCo2', label: 'قطع CO₂ فجأة (مع الضوء)' },
    ],
    sliderLabel: 'الزمن بعد التغيير',
    sliderMin: 0,
    sliderMax: 60,
    sliderStep: 5,
    sliderDefaut: 35,
    sliderUnite: 'ثانية',
    quizQuestion: 'لماذا يتراكم APG وينخفض RuBP عند الانتقال المفاجئ إلى الظلام؟',
    quizOptions: [
      'لأنّ إرجاع APG وتجديد RuBP يتطلّبان ATP و NADPH القادمَين من الضوء',
      'لأنّ الظلام يحوّل الغلوكوز مباشرة إلى APG',
      'لأنّ CO₂ يتوقّف عن الدخول في الظلام فورًا',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'تثبيت CO₂ على RuBP لإعطاء APG لا يحتاج للضوء مباشرة، لكن إرجاع APG وتجديد RuBP يتوقّفان بنفاد ATP و NADPH.',
    simuler: (cond, t) => {
      if (cond === 'sansLumiere') {
        const apg = clamp(45 + t * 0.85, 45, 96);
        const rubp = clamp(45 - t * 0.72, 4, 45);
        return {
          valeurA: apg,
          labelA: 'كمية APG',
          uniteA: '%',
          valeurB: rubp,
          labelB: 'كمية RuBP',
          uniteB: '%',
          badge: 'تراكم APG ونقصان RuBP',
          ton: 'gold',
          observation: `بعد ${t} ثانية في الظلام: يتراكم APG (${apg}%) لأنّه لا يُرجَع دون ATP/NADPH، ويستنفد RuBP (${rubp}%).`,
          conclusion: 'تثبت هذه التجربة ارتباط حلقة كالفن بنواتج المرحلة الكيميوضوئية (ATP و NADPH).',
        };
      }
      if (cond === 'sansCo2') {
        const apg = clamp(45 - t * 0.72, 5, 45);
        const rubp = clamp(45 + t * 0.85, 45, 95);
        return {
          valeurA: apg,
          labelA: 'كمية APG',
          uniteA: '%',
          valeurB: rubp,
          labelB: 'كمية RuBP',
          uniteB: '%',
          badge: 'تراكم RuBP وانخفاض APG',
          ton: 'clay',
          observation: `بعد ${t} ثانية دون CO₂: يتوقّف استهلاك RuBP فيتراكم (${rubp}%) بينما ينخفض APG إلى ${apg}%.`,
          conclusion: 'RuBP هو المستقبل الأوّلي لـ CO₂، والـ APG هو أوّل مركّب ينتج عن تثبيته.',
        };
      }
      return {
        valeurA: 48,
        labelA: 'كمية APG',
        uniteA: '%',
        valeurB: 48,
        labelB: 'كمية RuBP',
        uniteB: '%',
        badge: 'توازن حلقة كالفن (تركيب السكر)',
        ton: 'forest',
        observation: `بوجود الضوء و CO₂، تُجدَّد جزيئات RuBP بنفس وتيرة استهلاكها، فيستمرّ تركيب السكريات السداسية.`,
        conclusion: 'يحدث تكامل حيوي بين المرحلة الكيميوضوئية والمرحلة الكيميوحيوية في الصانعة الخضراء.',
      };
    },
  },

  // ── الوحدة 7: التنفّس الخلوي وإنتاج ATP ──────────────────────────────────
  {
    id: 'u7-respiration',
    uniteId: 'u7',
    uniteNum: 7,
    uniteTitre: 'التنفّس الخلوي وإنتاج ATP',
    titre: 'التنفّس الهوائي مقابل التخمّر الكحولي',
    questionCuriosite: 'لماذا ينتج التنفّس الهوائي طاقة أكبر بـ 19 مرّة من التخمّر لنفس الغلوكوز؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'aerobie', label: 'وسط هوائي (بوجود O₂)' },
      { id: 'anaerobie', label: 'وسط لاهوائي (غياب O₂)' },
    ],
    sliderLabel: 'عدد جزيئات الغلوكوز المستهلكة',
    sliderMin: 1,
    sliderMax: 5,
    sliderStep: 1,
    sliderDefaut: 2,
    sliderUnite: 'غلوكوز',
    quizQuestion: 'أين تبقى معظم الطاقة الكيميائية في حالة التخمّر الكحولي؟',
    quizOptions: [
      'مخزّنة داخل جزيئات الإيثانول (هدم جزئي للغلوكوز)',
      'متحرّرة على شكل 38 ATP في الميتوكندريون',
      'متحوّلة إلى أكسجين مذاب',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'التنفّس يهدم الغلوكوز كليًّا إلى CO₂ و H₂O منتجًا ~38 ATP، أمّا التخمّر فيهدمه جزئيًّا إلى إيثانول غني بالطاقة و 2 ATP فقط.',
    simuler: (cond, gluc) => {
      if (cond === 'aerobie') {
        const atp = gluc * 38;
        return {
          valeurA: clamp((atp / 190) * 100),
          labelA: `إنتاج الطاقة (${atp} ATP)`,
          uniteA: '%',
          valeurB: clamp(gluc * 19),
          labelB: 'استهلاك O₂ ونشاط الميتوكندري',
          uniteB: '%',
          badge: `هدم كلّي ← ${atp} جزيئة ATP`,
          ton: 'forest',
          observation: `هدم ${gluc} غلوكوز في وجود O₂ يُنتج ${atp} جزيئة ATP مع استهلاك O₂ وطرح CO₂ والماء.`,
          conclusion: 'الأكسدة التنفّسية الكاملة داخل الميتوكندريون ذات مردود طاقوي عالٍ (38 ATP/غلوكوز).',
        };
      }
      const atp = gluc * 2;
      return {
        valeurA: clamp((atp / 190) * 100, 5, 100),
        labelA: `إنتاج الطاقة (${atp} ATP فقط)`,
        uniteA: '%',
        valeurB: clamp(gluc * 20),
        labelB: 'تراكم الإيثانول (طاقة متبقّية)',
        uniteB: '%',
        badge: `هدم جزئي ← ${atp} ATP + إيثانول`,
        ton: 'gold',
        observation: `في غياب O₂، يعطي ${gluc} غلوكوز ${atp} ATP فقط في الهيولى مع تراكم الإيثانول الذي يحتفظ بأغلب الطاقة.`,
        conclusion: 'التخمّر هدم جزئي منخفض المردود (2 ATP/غلوكوز) يحدث في الهيولى دون تدخّل الأكسجين.',
      };
    },
  },
  {
    id: 'u7-mitchell',
    uniteId: 'u7',
    uniteNum: 7,
    uniteTitre: 'التنفّس الخلوي وإنتاج ATP',
    titre: 'تدرّج البروتونات والـ ATP سينتاز (ميتشل)',
    questionCuriosite: 'كيف يصنع الغشاء الداخلي للميتوكندريون جزيئات ATP من تدفّق H⁺؟',
    visuel: 'cellule-mecanisme',
    conditions: [
      { id: 'gradient', label: 'تدرّج H⁺ طبيعي (ΔpH > 0)' },
      { id: 'dnp', label: 'إضافة DNP (ثقب الغشاء لـ H⁺)' },
      { id: 'oligo', label: 'إضافة أوليغوميسين (غلق ATP سينتاز)' },
    ],
    sliderLabel: 'فارق التركيز ΔpH عبر الغشاء',
    sliderMin: 0,
    sliderMax: 4,
    sliderStep: 0.5,
    sliderDefaut: 3,
    sliderUnite: 'ΔpH',
    quizQuestion: 'ما هو المحرّك المباشر لعمل الكرية المذنّبة (ATP سينتاز)؟',
    quizOptions: [
      'تدفّق بروتونات H⁺ عبر القناة وفق تدرّج التركيز نحو الحشوة',
      'دخول الغلوكوز مباشرة عبر الغشاء الداخلي',
      'تثبيت CO₂ على ADP',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'السيل البروتوني لـ H⁺ عبر الكريات المذنّبة يحرّر طاقة تُستعمل في فسفرة ADP + Pi إلى ATP.',
    simuler: (cond, dph) => {
      if (cond === 'dnp') {
        return {
          valeurA: 4,
          labelA: 'تركيب ATP',
          uniteA: '%',
          valeurB: 90,
          labelB: 'تبدّد الطاقة كحرارة',
          uniteB: '%',
          badge: 'تسرّب H⁺ خارج الكريات (لا ATP)',
          ton: 'clay',
          observation:
            'تتسرّب بروتونات H⁺ عبر الثقوب التي يحدثها DNP دون المرور بـ ATP سينتاز، فينعدم تركيب ATP وتتحرّر الطاقة حرارةً.',
          conclusion: 'سلامة الغشاء الداخلي ضرورية للحفاظ على تدرّج H⁺ وتوجيهه حصريًّا عبر ATP سينتاز.',
          extra: 1,
        };
      }
      if (cond === 'oligo') {
        return {
          valeurA: 0,
          labelA: 'تركيب ATP',
          uniteA: '%',
          valeurB: clamp(dph * 25),
          labelB: 'تدرّج H⁺ المحبوس',
          uniteB: '%',
          badge: 'قناة ATP سينتاز مغلقة',
          ton: 'clay',
          observation: `رغم وجود تدرّج (ΔpH = ${dph})، يغلق الأوليغوميسين قناة ATP سينتاز فيتوقّف تركيب ATP (0%).`,
          conclusion: 'الكريات المذنّبة (ATP سينتاز) هي المقرّ الوحيد للفسفرة التأكسدية.',
          extra: 2,
        };
      }
      const atp = clamp(dph * 25);
      return {
        valeurA: atp,
        labelA: 'سرعة تركيب ATP',
        uniteA: '%',
        valeurB: atp,
        labelB: 'تدفّق H⁺ عبر ATP سينتاز',
        uniteB: '%',
        badge: dph >= 1.5 ? 'فسفرة تأكسدية فعّالة' : 'تدرّج ضعيف جدًّا',
        ton: dph >= 1.5 ? 'forest' : 'gold',
        observation:
          dph === 0
            ? 'عند تساوي pH على جهتَي الغشاء (ΔpH = 0)، لا تتدفّق البروتونات ولا يتشكّل ATP.'
            : `فارق ΔpH = ${dph} يدفع سيل H⁺ عبر ATP سينتاز، فيُنتَج ATP بنسبة ${atp}%.`,
        conclusion: 'تدرّج البروتونات ΔpH هو الطاقة الكامنة التي تحفّز فسفرة ADP إلى ATP.',
        extra: 0,
      };
    },
  },

  // ── الوحدة 8: توظيف المكتسبات الطاقوية ──────────────────────────────────
  {
    id: 'u8-bilan',
    uniteId: 'u8',
    uniteNum: 8,
    uniteTitre: 'توظيف المكتسبات الطاقوية',
    titre: 'الميزان الغازي للنبات: تركيب ضوئي ↔ تنفّس',
    questionCuriosite: 'لماذا يطرح النبات الأخضر O₂ نهارًا ويستهلكه ليلًا؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'jour', label: 'تغيير الإضاءة بحرّية' },
      { id: 'compensation', label: 'ضبط عند نقطة التعويض' },
    ],
    sliderLabel: 'شدّة الإضاءة',
    sliderMin: 0,
    sliderMax: 100,
    sliderStep: 5,
    sliderDefaut: 70,
    sliderUnite: '%',
    quizQuestion: 'ما الذي يحدث في النبات عند نقطة التعويض الضوئي؟',
    quizOptions: [
      'يتساوى O₂ المطروح بالتركيب الضوئي مع O₂ المستهلك بالتنفّس (محصّلة غازية 0)',
      'يتوقّف التنفّس الخلوي تمامًا',
      'تتوقّف الصانعات الخضراء عن العمل',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'التنفّس مستمرّ ليلًا ونهارًا (25% ثابتة)، وعندما يبلغ التركيب الضوئي 25% تتساوى العمليتان وتكون المحصّلة الظاهرية صفرًا.',
    simuler: (cond, lum) => {
      const l = cond === 'compensation' ? 25 : lum;
      const photo = clamp(l);
      const resp = 25;
      const bilan = photo - resp;
      return {
        valeurA: photo,
        labelA: 'شدّة التركيب الضوئي',
        uniteA: '%',
        valeurB: resp,
        labelB: 'شدّة التنفّس (ثابتة)',
        uniteB: '%',
        badge:
          bilan > 3
            ? `فائض طرح O₂ (+${bilan})`
            : bilan < -3
              ? `امتصاص صافٍ لـ O₂ (${bilan})`
              : 'نقطة التعويض (توازن تام)',
        ton: bilan > 3 ? 'forest' : bilan < -3 ? 'clay' : 'gold',
        observation:
          bilan > 3
            ? `الإضاءة (${l}%) تجعل التركيب الضوئي يفوق التنفّس، فيطرح النبات فائض O₂ ويراكم مادة عضوية.`
            : bilan < -3
              ? `الإضاءة الضعيفة (${l}%) تجعل التنفّس يغلب التركيب الضوئي، فيستهلك النبات O₂ ويطرح CO₂.`
              : `عند إضاءة 25% (نقطة التعويض)، يستهلك التنفّس كل O₂ الذي ينتجه التركيب الضوئي.`,
        conclusion: 'يتكامل التركيب الضوئي والتنفّس داخل نفس النبات، وتحدّد شدّة الإضاءة اتّجاه المبادلات الصافية.',
      };
    },
  },
  {
    id: 'u8-ecosysteme',
    uniteId: 'u8',
    uniteNum: 8,
    uniteTitre: 'توظيف المكتسبات الطاقوية',
    titre: 'تدفّق الطاقة ودورة المادة في المنظومة البيئية',
    questionCuriosite: 'لماذا تضيع 90% من الطاقة عند الانتقال من مستوى غذائي إلى آخر؟',
    visuel: 'pyramide-flux',
    conditions: [
      { id: 'equilibre', label: 'منظومة بيئية متوازنة' },
      { id: 'sansDecomp', label: 'غياب الكائنات المحلّلة' },
    ],
    sliderLabel: 'طاقة المنتجين الأوّليين (النباتات)',
    sliderMin: 20,
    sliderMax: 100,
    sliderStep: 10,
    sliderDefaut: 100,
    sliderUnite: '%',
    quizQuestion: 'ما هو الفرق الجوهري بين مسار المادة ومسار الطاقة في المنظومة البيئية؟',
    quizOptions: [
      'المادة تدور في حلقة مغلقة بفضل المحلّلات، بينما الطاقة تتدفّق خطّيًا وتضيع كحرارة',
      'الطاقة تُعاد تدويرها 100% إلى الشمس',
      'المادة تضيع نهائيًّا في كل مستوى غذائي',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'المحلّلات تُعيد تمعدن المادة العضوية إلى أملاح معدنية للنبات، بينما تضيع أغلب الطاقة بالتنفّس كحرارة غير قابلة للاسترجاع.',
    simuler: (cond, prod) => {
      const facteur = cond === 'sansDecomp' ? 0.35 : 1;
      const p1 = clamp(prod * facteur);
      const c1 = clamp(p1 * 0.15, 2, 30);
      return {
        valeurA: p1,
        labelA: 'كتلة المنتجين المتاحة',
        uniteA: '%',
        valeurB: c1,
        labelB: 'طاقة المستهلكين (الانتقال ~10%)',
        uniteB: '%',
        badge: cond === 'sansDecomp' ? 'توقّف تدوير الأملاح المعدنية' : 'تدفّق خطّي للطاقة ودورة للمادة',
        ton: cond === 'sansDecomp' ? 'clay' : 'forest',
        observation:
          cond === 'sansDecomp'
            ? 'دون المحلّلات تتراكم البقايا وتنضب الأملاح المعدنية، فتتراجع إنتاجية النباتات وكل الشبكة الغذائية.'
            : `من أصل ${p1}% طاقة لدى المنتجين، لا ينتقل سوى ~${c1}% للمستهلكين، ويُفقَد الباقي بالتنفّس كحرارة.`,
        conclusion: 'الطاقة تتدفّق وتتناقص عبر المستويات الغذائية، أمّا المادة فتدور بفضل الكائنات المحلّلة.',
        extra: cond === 'sansDecomp' ? 0 : 1,
      };
    },
  },

  // ── الوحدة 9: النشاط التكتوني للصفائح ───────────────────────────────────
  {
    id: 'u9-dorsale',
    uniteId: 'u9',
    uniteNum: 9,
    uniteTitre: 'النشاط التكتوني للصفائح',
    titre: 'اتّساع قاع المحيط والاختلالات المغناطيسية',
    questionCuriosite: 'كيف تثبت أشرطة المغناطيسية القديمة على جانبَي الظهرة حركة تباعد الصفائح؟',
    visuel: 'coupe-geologie',
    conditions: [
      { id: 'rapide', label: 'تباعد نشط (ظهرة محيطية)' },
      { id: 'lent', label: 'تباعد بطيء' },
    ],
    sliderLabel: 'الزمن الجيولوجي منذ الفتح',
    sliderMin: 2,
    sliderMax: 20,
    sliderStep: 2,
    sliderDefaut: 12,
    sliderUnite: 'م.سنة',
    quizQuestion: 'ما الذي نلاحظه على أشرطة البازلت المتناظرة على جانبَي محور الظهرة؟',
    quizOptions: [
      'يزداد عمر الصخور كلّما ابتعدنا عن الظهرة مع تناظر تام للأقطاب المغناطيسية',
      'تكون الصخور الأقدم عند محور الظهرة مباشرة',
      'الأقطاب المغناطيسية تبقى موجبة دائمًا دون انقلاب',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'تتبرّد الحمم البازلتية في محور الظهرة مسجّلة قطبية الحقل المغناطيسي آنذاك ثمّ تُدفع بالتناظر نحو الجانبين.',
    simuler: (cond, ma) => {
      const vitesse = cond === 'rapide' ? 4 : 2; // سم/سنة
      const largeur = clamp(ma * vitesse, 8, 96);
      const bandes = Math.max(1, Math.round(ma / 4));
      return {
        valeurA: largeur,
        labelA: 'عرض القشرة المحيطية الجديدة',
        uniteA: '%',
        valeurB: bandes,
        labelB: 'أزواج الأشرطة المتناظرة',
        uniteB: 'زوج',
        badge: `اتّساع متناظر (${vitesse} سم/سنة)`,
        ton: 'forest',
        observation: `بعد ${ma} مليون سنة، تتكوّن ${bandes} أزواج من الأشرطة المغناطيسية المتناظرة، والأحدث دائمًا في محور الظهرة.`,
        conclusion: 'التناظر المغناطيسي وتزايد عمر البازلت بالابتعاد عن الظهرة دليلان قاطعان على اتّساع قاع المحيط.',
        extra: 1, // نمط الظهرة
      };
    },
  },
  {
    id: 'u9-subduction',
    uniteId: 'u9',
    uniteNum: 9,
    uniteTitre: 'النشاط التكتوني للصفائح',
    titre: 'الغوص، مستوى واداتي-بنيوف والبركنة الأنديزيتية',
    questionCuriosite: 'لماذا تنتج الصهارة في مناطق الغوص رغم أنّ اللوح الغائص بارد؟',
    visuel: 'coupe-geologie',
    conditions: [
      { id: 'hydrate', label: 'غوص طبيعي (تحرير الماء H₂O)' },
      { id: 'sec', label: 'لوح جافّ افتراضي (بلا ماء)' },
    ],
    sliderLabel: 'عمق البؤر الزلزالية الملاحَظة',
    sliderMin: 20,
    sliderMax: 300,
    sliderStep: 20,
    sliderDefaut: 140,
    sliderUnite: 'km',
    quizQuestion: 'ما الدور الحاسم للماء المحرَّر من اللوح المحيطي الغائص على عمق ~100 km؟',
    quizOptions: [
      'يخفّض درجة حرارة انصهار بيريدوتيت البرنس الطافي فيحدث انصهار جزئي',
      'يبرّد البرنس فيمنع تشكّل البراكين',
      'يحوّل الغرانيت إلى بازلت محيطي',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'ارتفاع الضغط والحرارة يجفّف معادن اللوح الغائص فيصعد الماء إلى البرنس الطافي ويخفّض صلبوس البيريدوتيت.',
    simuler: (cond, prof) => {
      const magma = cond === 'hydrate' && prof >= 80 ? clamp((prof - 60) * 0.55, 25, 95) : 5;
      const seisme = clamp((prof / 300) * 100);
      return {
        valeurA: magma,
        labelA: 'نسبة الانصهار الجزئي (صهارة)',
        uniteA: '%',
        valeurB: seisme,
        labelB: 'عمق توزع بؤر واداتي-بنيوف',
        uniteB: '%',
        badge:
          cond === 'sec'
            ? 'لا انصهار (غياب الماء)'
            : prof >= 80
              ? 'تجفيف اللوح ← بركنة أنديزيتية'
              : 'عمق سطحي (قبل تحرير الماء)',
        ton: magma >= 25 ? 'forest' : cond === 'sec' ? 'clay' : 'gold',
        observation:
          cond === 'sec'
            ? 'في غياب الماء يبقى صلبوس البيريدوتيت مرتفعًا جدًّا فلا يحدث انصهار جزئي ولا بركنة.'
            : prof >= 80
              ? `عند عمق ${prof} km تتوزّع البؤر الزلزالية على مستوى مائل ويتحرّر الماء مميهًا البرنس فتنطلق صهارة أنديزيتية.`
              : `عند عمق ${prof} km تسجَّل زلازل سطحية قرب الخندق قبل بلوغ عمق تحرير الماء (~100 km).`,
        conclusion: 'تجفيف اللوح المحيطي الغائص هو السبب المباشر للانصهار الجزئي وتشكّل البركنة الأنديزيتية.',
        extra: 2, // نمط الغوص
      };
    },
  },

  // ── الوحدة 10: بنية الكرة الأرضية ────────────────────────────────────────
  {
    id: 'u10-sismique',
    uniteId: 'u10',
    uniteNum: 10,
    uniteTitre: 'بنية الكرة الأرضية',
    titre: 'الموجات الزلزالية P و S واكتشاف النواة السائلة',
    questionCuriosite: 'كيف أثبت العلماء أنّ النواة الخارجية سائلة دون حفر أعمق من 12 km؟',
    visuel: 'courbe-double',
    conditions: [
      { id: 'reel', label: 'نموذج أرضي حقيقي (نواة خارجية سائلة)' },
      { id: 'solide', label: 'فرضية أرض صلبة متجانسة (للمقارنة)' },
    ],
    sliderLabel: 'العمق داخل الكرة الأرضية',
    sliderMin: 0,
    sliderMax: 6300,
    sliderStep: 150,
    sliderDefaut: 3000,
    sliderUnite: 'km',
    quizQuestion: 'ماذا يحدث للموجات القصّية S عند انقطاع غوتنبرغ (عمق 2900 km)؟',
    quizOptions: [
      'تختفي تمامًا (Vs = 0) لأنّ النواة الخارجية سائلة',
      'تتضاعف سرعتها فجأة إلى 20 km/s',
      'تتحوّل إلى موجات سطحية',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'الموجات S لا تنتشر في السوائل؛ اختفاؤها عند 2900 km وهبوط سرعة P يثبتان أنّ النواة الخارجية سائلة.',
    simuler: (cond, depth) => {
      if (cond === 'solide') {
        const vp = clamp(62 + (depth / 6300) * 34);
        const vs = clamp(44 + (depth / 6300) * 26);
        return {
          valeurA: vp,
          labelA: 'سرعة الموجات P (نسبية)',
          uniteA: '%',
          valeurB: vs,
          labelB: 'سرعة الموجات S (نسبية)',
          uniteB: '%',
          badge: 'فرضية افتراضية: وسط صلب متجانس',
          ton: 'gold',
          observation: `لو كانت الأرض صلبة تمامًا عند عمق ${depth} km، لاستمرّت الموجات S في الانتشار (${vs}%) دون اختفاء؛ لكن الواقع الزلزالي يكذّب هذه الفرضية!`,
          conclusion: 'مقارنة النموذجين تثبت أنّ اختفاء S عند 2900 km دليل قاطع على سيولة النواة الخارجية.',
        };
      }
      let vp: number;
      let vs: number;
      let couche: string;
      let ton: 'forest' | 'gold' | 'clay' = 'forest';
      if (depth < 700) {
        vp = 65;
        vs = 48;
        couche = 'القشرة والبرنس العلوي (صلب)';
      } else if (depth < 2900) {
        vp = clamp(68 + ((depth - 700) / 2200) * 30);
        vs = clamp(50 + ((depth - 700) / 2200) * 20);
        couche = 'البرنس السفلي (صلب كثيف)';
      } else if (depth < 5150) {
        vp = 58;
        vs = 0;
        couche = 'النواة الخارجية السائلة (انقطاع غوتنبرغ)';
        ton = 'clay';
      } else {
        vp = 84;
        vs = 28;
        couche = 'النواة الداخلية / البذرة الصلبة (انقطاع ليمان)';
        ton = 'gold';
      }
      return {
        valeurA: vp,
        labelA: 'سرعة الموجات P (نسبية)',
        uniteA: '%',
        valeurB: vs,
        labelB: 'سرعة الموجات S (نسبية)',
        uniteB: '%',
        badge: couche,
        ton,
        observation:
          vs === 0
            ? `عند عمق ${depth} km (النواة الخارجية): تختفي الموجات S تمامًا (0%) وتنخفض P فجأة ← وسط سائل!`
            : `عند عمق ${depth} km (${couche}): تنتشر الموجتان P و S معًا ممّا يؤكّد الحالة الصلبة للوسط.`,
        conclusion: 'التغيّرات المفاجئة لسرعة P واختفاء S تحدّد الانقطاعات الرئيسية: موهو، غوتنبرغ (2900 km)، وليمان (5150 km).',
      };
    },
  },
  {
    id: 'u10-geotherme',
    uniteId: 'u10',
    uniteNum: 10,
    uniteTitre: 'بنية الكرة الأرضية',
    titre: 'منطقة الظلّ الزلزالي حول الكرة الأرضية',
    questionCuriosite: 'لماذا لا تسجّل محطّات الزلازل بين 105° و 142° أيّ موجات P مباشرة؟',
    visuel: 'coupe-geologie',
    conditions: [
      { id: 'ondesP', label: 'تتبّع الموجات P (أوّلية)' },
      { id: 'ondesS', label: 'تتبّع الموجات S (ثانوية)' },
    ],
    sliderLabel: 'المسافة الزاوية عن البؤرة',
    sliderMin: 0,
    sliderMax: 180,
    sliderStep: 10,
    sliderDefaut: 120,
    sliderUnite: '°',
    quizQuestion: 'ما سبب امتداد منطقة الظلّ للموجات S من 105° حتى 180°؟',
    quizOptions: [
      'لأنّ النواة الخارجية السائلة تمتصّ الموجات S وتمنع عبورها تمامًا',
      'لأنّ المسافة طويلة جدًّا على سطح القشرة',
      'لأنّ الموجات S تتحرّك في الهواء فقط',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'تنكسر الموجات P عند عبور النواة السائلة فتنحرف تاركة منطقة ظلّ بين 105° و 142°، أمّا S فتُحجب كليًّا بعد 105°.',
    simuler: (cond, angle) => {
      if (cond === 'ondesS') {
        const recu = angle <= 105;
        return {
          valeurA: recu ? 88 : 0,
          labelA: 'استقبال الموجات S',
          uniteA: '%',
          valeurB: angle,
          labelB: 'الزاوية من البؤرة',
          uniteB: '°',
          badge: recu ? 'محطّة داخل مجال الاستقبال' : 'منطقة الظلّ الكلّي لـ S (>105°)',
          ton: recu ? 'forest' : 'clay',
          observation: recu
            ? `عند الزاوية ${angle}°، تمرّ الموجات S عبر البرنس الصلب وتصل إلى المحطّة بوضوح.`
            : `عند الزاوية ${angle}° (>105°)، تعترض النواة الخارجية السائلة مسار الموجات S فتغيب كليًّا.`,
          conclusion: 'منطقة الظلّ الواسعة للموجات S (105°–180°) تحدّد حجم النواة الخارجية السائلة بدقّة.',
          extra: 3, // مقطع الكرة الأرضية
        };
      }
      const ombreP = angle > 105 && angle < 142;
      return {
        valeurA: ombreP ? 0 : angle >= 142 ? 72 : 92,
        labelA: 'استقبال الموجات P',
        uniteA: '%',
        valeurB: angle,
        labelB: 'الزاوية من البؤرة',
        uniteB: '°',
        badge: ombreP
          ? 'منطقة الظلّ الزلزالي لـ P (105°–142°)'
          : angle >= 142
            ? 'عودة الموجات P بعد انكسارها في النواة'
            : 'وصول مباشر عبر البرنس',
        ton: ombreP ? 'clay' : angle >= 142 ? 'gold' : 'forest',
        observation: ombreP
          ? `عند ${angle}° لا تصل موجات P بسبب انكسارها الشديد عند دخول النواة الخارجية السائلة.`
          : angle >= 142
            ? `بعد 142° تعاود الموجات P الظهور لكن متأخّرة لأنّها عبرت النواة الخارجية السائلة.`
            : `عند ${angle}° تصل الموجات P مباشرة عبر البرنس الصلب.`,
        conclusion: 'انكسار الموجات P عند انقطاع غوتنبرغ يُحدث منطقة ظلّ مميّزة بين 105° و 142°.',
        extra: 3,
      };
    },
  },

  // ── الوحدة 11: البنيات الجيولوجية ────────────────────────────────────────
  {
    id: 'u11-deformation',
    uniteId: 'u11',
    uniteNum: 11,
    uniteTitre: 'البنيات الجيولوجية الناتجة عن التكتونية',
    titre: 'تشوّهات القشرة: الطيّات والفوالق المعكوسة',
    questionCuriosite: 'لماذا تلتوي الطبقات الصخرية أحيانًا (طيّات) وتنكسر أحيانًا أخرى (فوالق)؟',
    visuel: 'coupe-geologie',
    conditions: [
      { id: 'ductile', label: 'صخور مرنة (حرارة وضغط) + انضغاط' },
      { id: 'cassant', label: 'صخور صلبة سطحية + انضغاط' },
      { id: 'extension', label: 'صخور صلبة + قوى تمدّد' },
    ],
    sliderLabel: 'شدّة القوى التكتونية',
    sliderMin: 0,
    sliderMax: 100,
    sliderStep: 10,
    sliderDefaut: 70,
    sliderUnite: '%',
    quizQuestion: 'ما هي البنية التي تدلّ على قوى انضغاط وتقلّص للقشرة الأرضية؟',
    quizOptions: [
      'الطيّات والفوالق المعكوسة (تصادم وتقارب الصفائح)',
      'الفوالق العادية فقط',
      'الطبقات الأفقية غير المشوّهة',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'الانضغاط يقلّص القشرة ويزيد سمكها مُنتجًا طيّات في الصخور المرنة وفوالق معكوسة في الصخور الصلبة.',
    simuler: (cond, force) => {
      if (cond === 'extension') {
        return {
          valeurA: force,
          labelA: 'درجة التمدّد والانكسار',
          uniteA: '%',
          valeurB: clamp(100 - force * 0.4),
          labelB: 'سمك القشرة النسبي',
          uniteB: '%',
          badge: force >= 30 ? 'فالق عادي (تمدّد وترقّق)' : 'طبقات شبه أفقية',
          ton: 'gold',
          observation: `قوى التمدّد (${force}%) تكسر الصخور الصلبة مكوّنة فوالق عادية مع تباعد الكتلتين وترقّق القشرة.`,
          conclusion: 'الفوالق العادية شاهد على حركات التباعد والتمدّد التكتوني.',
          extra: 4, // تشوه فالق
        };
      }
      if (cond === 'cassant') {
        return {
          valeurA: force,
          labelA: 'درجة الانكسار والزحف',
          uniteA: '%',
          valeurB: clamp(60 + force * 0.4),
          labelB: 'زيادة سمك السلسلة الجبلية',
          uniteB: '%',
          badge: force >= 30 ? 'فالق معكوس (انضغاط وتقلّص)' : 'بداية إجهاد صخري',
          ton: 'clay',
          observation: `تحت انضغاط ${force}%، تنكسر الصخور الصلبة فتصعد الكتلة العلوية فوق السفلية (فالق معكوس).`,
          conclusion: 'الفوالق المعكوسة والزحوف التكتونية شواهد مباشرة على تقلّص القشرة أثناء التصادم.',
          extra: 4,
        };
      }
      return {
        valeurA: force,
        labelA: 'درجة الطيّ والتقلّص',
        uniteA: '%',
        valeurB: clamp(60 + force * 0.35),
        labelB: 'ارتفاع التضاريس',
        uniteB: '%',
        badge: force >= 30 ? 'طيّات محدّبة ومقعّرة (تشوّه مرن)' : 'طبقات رسوبية أفقية',
        ton: 'forest',
        observation: `تحت انضغاط ${force}% في العمق، تلتوي الطبقات المرنة دون انكسار مشكّلة طيّات متتالية.`,
        conclusion: 'نفس قوى الانضغاط تُعطي طيّات في الصخور المرنة وفوالق معكوسة في الصخور الصلبة.',
        extra: 5, // طيات
      };
    },
  },
  {
    id: 'u11-migmatite',
    uniteId: 'u11',
    uniteNum: 11,
    uniteTitre: 'البنيات الجيولوجية الناتجة عن التكتونية',
    titre: 'تشكّل المغماتيت: الانصهار الجزئي (P / T)',
    questionCuriosite: 'لماذا يجمع صخر المغماتيت بين أشرطة داكنة متحوّلة وأشرطة فاتحة غرانيتية؟',
    visuel: 'phase-pt',
    conditions: [
      { id: 'hydrate', label: 'صخر مميّه (وجود الماء)' },
      { id: 'sec', label: 'صخر جافّ (بلا ماء)' },
    ],
    sliderLabel: 'درجة الحرارة في جذر السلسلة الجبلية',
    sliderMin: 400,
    sliderMax: 1100,
    sliderStep: 50,
    sliderDefaut: 750,
    sliderUnite: '°C',
    quizQuestion: 'ماذا يمثّل صخر المغماتيت في الطبيعة؟',
    quizOptions: [
      'صخر وسيط ناتج عن انصهار جزئي لصخر متحوّل (غنيس) عند تجاوز منحنى الصلبوس',
      'صخر بركاني سريع التبرّد على السطح',
      'صخر رسوبي متشكّل في قاع البحر',
    ],
    quizBonneIndex: 0,
    quizExplication:
      'عند تجاوز الصلبوس المميّه (~680°C) ينصهر الجزء الفاتح (كوارتز+فلدسبار) جزئيًّا بينما يبقى الجزء الداكن صلبًا، فيتكوّن المغماتيت.',
    simuler: (cond, temp) => {
      const solidus = cond === 'hydrate' ? 680 : 950;
      const liquidus = solidus + 220;
      const fusion =
        temp <= solidus
          ? 0
          : temp >= liquidus
            ? 100
            : clamp(((temp - solidus) / (liquidus - solidus)) * 100);
      const etat =
        fusion === 0
          ? 'صخر صلب متحوّل (غنيس)'
          : fusion < 90
            ? 'انصهار جزئي ← تشكّل المغماتيت!'
            : 'انصهار شبه كلّي ← صهارة غرانيتية';
      return {
        valeurA: fusion,
        labelA: 'نسبة السائل الصهاري',
        uniteA: '%',
        valeurB: temp,
        labelB: 'درجة الحرارة الحالية',
        uniteB: '°C',
        badge: etat,
        ton: fusion === 0 ? 'gold' : fusion < 90 ? 'forest' : 'clay',
        observation:
          fusion === 0
            ? `عند ${temp}°C (أقل من الصلبوس ${solidus}°C)، يبقى الصخر صلبًا تمامًا دون انصهار.`
            : fusion < 90
              ? `عند ${temp}°C يتجاوز الصخر الصلبوس (${solidus}°C) فتنصهر المعادن الفاتحة جزئيًّا (${fusion}%) مشكّلة المغماتيت.`
              : `عند ${temp}°C ينصهر الصخر تقريبًا بالكامل (${fusion}%) متحوّلًا إلى صهارة غرانيتية.`,
        conclusion: 'المغماتيت شاهد جيولوجي على بداية الانصهار الجزئي في جذور السلاسل الجبلية المميّهة.',
        extra: temp,
      };
    },
  },
];

export const UNITES_LABO: { id: string; num: number; titre: string }[] = Array.from(
  new Map(
    EXPERIENCES_LABO.map((e) => [e.uniteId, { id: e.uniteId, num: e.uniteNum, titre: e.uniteTitre }]),
  ).values(),
);

export function experiencesDeUnite(uniteId: string): ExperienceLabo[] {
  return EXPERIENCES_LABO.filter((e) => e.uniteId === uniteId);
}
