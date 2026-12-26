import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U7: BanqueDefi[] = [
  {
    "id": "u7-levure-rendement",
    "uniteId": "u7",
    "unitId": "u7",
    "engine": "squelette",
    "titre": "مردود التنفّس مقابل التخمّر",
    "duree": "≈ 2 د",
    "ideeBac": "التنفّس = هدم كلّي (38 ATP، نموّ كبير) · التخمّر = هدم جزئي (2 ATP، طاقة ضائعة في الإيثانول).",
    "defi": {
      "id": "u7-levure-rendement",
      "uniteLabel": "الوحدة 7 · التنفّس الخلوي وإنتاج ATP",
      "consigne": "قارن كتلة الخميرة المتشكّلة في الوسطين.",
      "type": "barres",
      "courbe": [],
      "points": [],
      "ruptureAttendueId": "p-temoin",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "0.60",
      "valeurArriveeAttendue": "0.02",
      "uniteAttendue": "غ",
      "choixValeurs": [
        "0.60",
        "0.02",
        "0.2",
        "2"
      ],
      "choixUnites": [
        "غ",
        "mV",
        "و.إ"
      ],
      "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
      "sujetLabel": "كتلة الخميرة المتشكّلة / 1 غ غلوكوز",
      "domaines": [
        {
          "id": "temoin",
          "label": "وسط هوائي · تنفّس (شاهد)",
          "labelCourt": "وسط هوائي (0.60)",
          "tendanceAttendue": "stable",
          "valeurAttendue": "0.60",
          "valeurDepartAttendue": "0.60",
          "valeurArriveeAttendue": "0.60"
        },
        {
          "id": "anaer",
          "label": "وسط لا هوائي · تخمّر",
          "labelCourt": "وسط لا هوائي (0.02)",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "0.02",
          "valeurDepartAttendue": "0.60",
          "valeurArriveeAttendue": "0.02"
        }
      ],
      "axeXLabel": "الوسط",
      "axeYLabel": "كتلة الخميرة (غ) / 1 غ غلوكوز",
      "yMin": 0,
      "yMax": 0.8,
      "graduationsY": [
        0,
        0.2,
        0.4,
        0.6,
        0.8
      ],
      "courbeValeurs": [
        {
          "x": 18,
          "val": 0.6,
          "etiquette": "0.60"
        },
        {
          "x": 82,
          "val": 0.02,
          "etiquette": "0.02"
        }
      ],
      "etiquettesX": [
        {
          "x": 18,
          "label": "هوائي"
        },
        {
          "x": 82,
          "label": "لا هوائي"
        }
      ],
      "tendancesChoix": [
        {
          "id": "moins",
          "label": "أقلّ بكثير من الشاهد"
        },
        {
          "id": "temps",
          "label": "يتناقص تدريجيًا مع الزمن ↘"
        },
        {
          "id": "plus",
          "label": "أكبر من الشاهد"
        }
      ],
      "conclusions": [
        {
          "texte": "نموّ الخميرة ومردودها الطاقوي أكبر بكثير في الوسط الهوائي (التنفّس) مقارنةً بالتخمّر.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ كتلة الخميرة هي 0.02 غ في الوسط اللاهوائي مقابل 0.60 غ في الهوائي.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ التنفّس يهدم الغلوكوز كليًا فينتج 38 ATP بينما التخمّر ينتج 2 ATP فقط.",
          "correct": false,
          "feedback": "تفسير آلي خارجي عن سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u7-cyanure-mitochondrie",
    "uniteId": "u7",
    "unitId": "u7",
    "engine": "stylo",
    "titre": "تأثير السيانور (CN⁻) على الميتوكوندري",
    "duree": "≈ 2 د",
    "ideeBac": "توقّف السلسلة التنفسية (مثبّط مثل CN⁻) يوقف O₂ وضخّ H⁺ وتجديد NAD⁺/FAD وتركيب ATP معًا.",
    "defi": {
      "id": "u7-cyanure-mitochondrie",
      "uniteLabel": "الوحدة 7 · التنفّس الخلوي وإنتاج ATP",
      "probleme": "كيف يوقف سمّ السيانور (CN⁻) إنتاج الـ ATP رغم توفّر O₂ وحمض البيروفيك؟",
      "docA": "ميتوكوندري شاهدة + O₂ + بيروفيك: استهلاك مرتفع لـ O₂ وإنتاج كبير لـ ATP | بعد إضافة CN⁻: توقّف استهلاك O₂ وهبوط إنتاج ATP إلى شبه الصفر.",
      "docB": "يرتبط CN⁻ بالناقل الأخير في السلسلة التنفسية للغشاء الداخلي للميتوكوندري فيمنع انتقال الإلكترونات نحو المستقبل النهائي O₂.",
      "visuel": {
        "kind": "tableau",
        "titreAr": "الوثيقة (أ): أثر السيانور (CN⁻) على ميتوكوندري مع O₂ وبيروفيك",
        "colonnes": ["استهلاك O₂", "إنتاج ATP"],
        "lignes": [
          { "enteteAr": "شاهد (قبل CN⁻)", "cellules": ["مرتفع", "كبير"] },
          { "enteteAr": "بعد إضافة CN⁻", "cellules": ["توقّف", "هبوط إلى شبه الصفر"], "accent": "alerte" }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "السيانور يثبّط الأكسدة التنفسية (استهلاك O₂) وتركيب الـ ATP على مستوى الميتوكوندري",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "السيانور يرتبط بالناقل الأخير في السلسلة التنفسية للغشاء الداخلي",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "موقع الارتباط الجزيئي يظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "السيانور يمنع دخول حمض البيروفيك إلى الهيولى",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! حمض البيروفيك موجود والخلل حدث داخل الميتوكوندري."
            }
          ]
        },
        {
          "question": "ما النتيجة الجزيئية المباشرة لارتباط CN⁻ بالناقل الأخير؟",
          "choix": [
            {
              "texte": "توقّف نقل الإلكترونات وضخّ H⁺ ← زوال تدرّج البروتونات وتوقّف فسفرة ADP إلى ATP (مع تراكم NADH, H⁺ وFADH₂)",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "تتوقّف الميتوكوندري عن العمل كليًا وتموت الخلية الحيوانية فورًا من دون طاقة",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق توقّف ضخّ H⁺ وزوال التدرّج وفسفرة ADP (0.75 ن)!"
            },
            {
              "texte": "يثبّط CN⁻ إنزيمات التحلّل السكري في هيولى الخلية مباشرةً فيمنع تشكّل البيروفات",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "التحلّل السكري هيولي؛ CN⁻ يعمل على السلسلة التنفسية للغشاء الداخلي."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "تثبيط الناقل الأخير بـ CN⁻ يمنع إرجاع O₂ وأكسدة NADH, H⁺ وFADH₂ فيتوقف ضخ H⁺ ويزول التدرّج ولا يعمل ATP سنتاز.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن السيانور CN⁻ يوقف استهلاك O₂ على مستوى الميتوكوندري تمامًا كما يُظهر منحنى الشكل (أ).",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا يكرر نتيجة الشكل (أ) دون آلية السلسلة التنفسية."
            },
            {
              "texte": "يرفع السيانور CN⁻ من نفاذية الغشاء الداخلي للميتوكوندري فيتسارع إنتاج ATP بكثرة داخلها.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! المرافق المستعمل في التنفّس هو NADH, H⁺ (وليس مرافق التركيب الضوئي)."
            }
          ]
        }
      ]
    }
  }
,
{
  "id": "u7-respiration-fermentation-comparaison",
  "uniteId": "u7",
  "unitId": "u7",
  "engine": "poches",
  "titre": "مقارنة التنفّس والتخمّر الكحولي",
  "duree": "≈ 2 د",
  "ideeBac": "التنفّس يهدم الغلوكوز كليًا بطاقة 38 ATP بينما التخمّر يهدمه جزئيًا بطاقة 2 ATP.",
  "defi": {
    "id": "u7-respiration-fermentation-comparaison",
    "uniteLabel": "الوحدة 7 · تحويل الطاقة الكيميائية الكامنة في الجزيئات العضوية",
    "unitId": "u7",
    "consigneJetons": [
      "باستغلال",
      "معطيات",
      "الجدول،",
      "قارن",
      "بين",
      "الحصيلة",
      "الطاقوية",
      "ومصير",
      "المادة",
      "العضوية",
      "في",
      "التنفّس",
      "والتخمّر",
      "الكحولي،",
      "ثمّ",
      "فسّر",
      "ضعف",
      "نموّ",
      "الخميرة",
      "في",
      "الوسط",
      "اللاهوائي."
    ],
    "requiredTokens": [
      "باستغلال معطيات الجدول،",
      "قارن بين الحصيلة الطاقوية ومصير المادة العضوية في التنفّس والتخمّر الكحولي،",
      "فسّر ضعف نموّ الخميرة في الوسط اللاهوائي."
    ],
    "optionalContextTokens": [],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "blocs": [
      {
        "id": "b1",
        "label": "استغلال الجدول ومقارنة الحصيلة (38/2 ATP) والمصير العضوي",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "مقارنة نوعية: هدم كليّ مقابل هدم جزئي",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "تفسير ضعف النمو بطاقة 2 ATP فقط",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال معطيات الجدول،…",
        "correct": true
      },
      {
        "texte": "شرحٌ مباشر من الدرس دون استغلال الوثيقة المطلوبة في التعليمة!",
        "correct": false,
        "feedback": "بدأتَ بالشرح العام بدل المطلوب حرفيًا في التعليمة!"
      }
    ],
    "strict": {
      "requiredGroups": [
        {
          "id": "exploiter",
          "labelAr": "الفعل الإجرائي «باستغلال»",
          "planStepAr": "استغلال الجدول ومقارنة الحصيلة والمصير العضوي",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "comparer",
          "labelAr": "الفعل الإجرائي «قارن»",
          "planStepAr": "مقارنة نوعية: هدم كليّ مقابل هدم جزئي",
          "tokenIds": [
            "قارن"
          ]
        },
        {
          "id": "expliquer",
          "labelAr": "الفعل الإجرائي «فسّر»",
          "planStepAr": "تفسير ضعف النمو بطاقة 2 ATP فقط",
          "tokenIds": [
            "فسّر"
          ]
        }
      ],
      "toleratedTokenIds": [
        "معطيات",
        "الجدول،",
        "ثمّ",
        "بين"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "باستغلال معطيات الجدول،",
        "type": "trigger",
        "plan": "استغلال الجدول ومقارنة الحصيلة والمصير العضوي"
      },
      {
        "id": "s2",
        "texte": " ينتج التنفّس 38 ATP مع هدم كليّ إلى CO₂ وH₂O بينما التخمّر 2 ATP مع بقايا إيثانول، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "قارن بين الحصيلة الطاقوية ومصير المادة العضوية في التنفّس والتخمّر الكحولي،",
        "type": "trigger",
        "plan": "مقارنة نوعية: هدم كليّ مقابل هدم جزئي"
      },
      {
        "id": "s4",
        "texte": " فالهدم كليّ في التنفّس وجزئي في التخمّر، ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "فسّر ضعف نموّ الخميرة في الوسط اللاهوائي.",
        "type": "trigger",
        "plan": "تفسير ضعف النمو بطاقة 2 ATP فقط"
      }
    ],
    "copiePiegee": "في التنفّس يُنتَج 38 ATP وفي التخمّر 2 ATP فقط لذلك يكون النموّ ضعيفًا في غياب O₂.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — ذكر 38/2 ATP دون مقارنة مصير المادة العضوية (إيثانول/CO₂) ولا استغلال الجدول",
        "correct": true,
        "feedback": "قارن الطاقة وأهمل مصير المادة العضوية ولم يستغل الجدول صراحةً."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة لأنّه فسّر ضعف النمو بقلة ATP في الوسط اللاهوائي",
        "correct": false,
        "feedback": "التفسير موجود لكن المقارنة الكاملة (حصيلة + مصير عضوي) ناقصة."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ الأرقام 38 و2 ATP صحيحة علميًا",
        "correct": false,
        "feedback": "الأرقام صحيحة لكن المنهجية (استغلال/قارن/فسّر) غير مكتملة."
      }
    ],
    "feedbackPiege": "ذكر فرق ATP دون مقارنة مصير المادة العضوية (إيثانول مقابل CO₂ وH₂O) ودون استغلال الجدول."
  }
},
{
  "id": "u7-mito-substrat-pyruvate",
  "uniteId": "u7",
  "unitId": "u7",
  "engine": "poches",
  "titre": "المادة الأيضية المستعملة من الميتوكوندري",
  "duree": "≈ 2 د",
  "ideeBac": "الميتوكوندري يستهلك حمض البيروفيك مباشرة ولا يستهلك الغلوكوز (التحلل السكري هيولي).",
  "defi": {
    "id": "u7-mito-substrat-pyruvate",
    "uniteLabel": "الوحدة 7 · تحويل الطاقة الكيميائية الكامنة في الجزيئات العضوية",
    "unitId": "u7",
    "consigneJetons": [
      "باستغلال",
      "منحنى",
      "تغيّر",
      "O₂",
      "وATP",
      "في",
      "معلّق",
      "ميتوكوندري،",
      "حدّد",
      "المادة",
      "الأيضية",
      "المستعملة",
      "مباشرةً",
      "من",
      "طرف",
      "الميتوكوندري،",
      "ثمّ",
      "برّر",
      "عدم",
      "استهلاكها",
      "للغلوكوز."
    ],
    "requiredTokens": [
      "باستغلال منحنى تغيّر O₂ وATP في معلّق ميتوكوندري،",
      "حدّد المادة الأيضية المستعملة مباشرةً من طرف الميتوكوندري،",
      "برّر عدم استهلاكها للغلوكوز."
    ],
    "optionalContextTokens": [],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "blocs": [
      {
        "id": "b1",
        "label": "استغلال المنحنى (ثبات مع غلوكوز/انخفاض مع بيروفيك)",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "تحديد المادة المستعملة: حمض البيروفيك",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "تبرير: الغلوكوز يُهدم هيوليًا لا ميتوكوندريًا",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال منحنى تغيّر O₂ وATP…",
        "correct": true
      },
      {
        "texte": "شرحٌ مباشر من الدرس دون استغلال الوثيقة المطلوبة في التعليمة!",
        "correct": false,
        "feedback": "بدأتَ بالشرح العام بدل المطلوب حرفيًا في التعليمة!"
      }
    ],
    "strict": {
      "requiredGroups": [
        {
          "id": "exploiter",
          "labelAr": "الفعل الإجرائي «باستغلال»",
          "planStepAr": "استغلال المنحنى (ثبات مع غلوكوز/انخفاض مع بيروفيك)",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "determiner",
          "labelAr": "الفعل الإجرائي «حدّد»",
          "planStepAr": "تحديد المادة المستعملة: حمض البيروفيك",
          "tokenIds": [
            "حدّد"
          ]
        },
        {
          "id": "justifier",
          "labelAr": "الفعل الإجرائي «برّر»",
          "planStepAr": "تبرير: الغلوكوز يُهدم هيوليًا لا ميتوكوندريًا",
          "tokenIds": [
            "برّر"
          ]
        }
      ],
      "toleratedTokenIds": [
        "منحنى",
        "ثمّ"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "باستغلال منحنى تغيّر O₂ وATP في معلّق ميتوكوندري،",
        "type": "trigger",
        "plan": "استغلال المنحنى (ثبات مع غلوكوز/انخفاض مع بيروفيك)"
      },
      {
        "id": "s2",
        "texte": " يبقى O₂ ثابتًا بعد حقن الغلوكوز وينخفض بعد حقن حمض البيروفيك مع ارتفاع ATP، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "حدّد المادة الأيضية المستعملة مباشرةً من طرف الميتوكوندري،",
        "type": "trigger",
        "plan": "تحديد المادة المستعملة: حمض البيروفيك"
      },
      {
        "id": "s4",
        "texte": " وهي حمض البيروفيك، ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "برّر عدم استهلاكها للغلوكوز.",
        "type": "trigger",
        "plan": "تبرير: الغلوكوز يُهدم هيوليًا لا ميتوكوندريًا"
      }
    ],
    "copiePiegee": "تستعمل الميتوكوندري حمض البيروفيك لأنّ التحلّل السكري للغلوكوز يحدث في الهيولى خارج الميتوكوندري.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — ذكر التحلل السكري مباشرةً دون استغلال منحنى O₂/ATP وتحديد المادة",
        "correct": true,
        "feedback": "بدأ بالشرح النظري وأهمل استغلال المنحنى وتحديد المادة المستعملة."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة لأنّه برّر بشكل صحيح عدم استهلاك الميتوكوندري للغلوكوز",
        "correct": false,
        "feedback": "التبرير صحيح لكن الاستغلال والتحديد المطلوبان ناقصان."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ المعلومة عن موقع التحلل السكري معروفة",
        "correct": false,
        "feedback": "المعلومة صحيحة لكن التعليمة تفرض استغلال المنحنى."
      }
    ],
    "feedbackPiege": "شرح مباشرةً دون استغلال حقن الغلوكوز/البيروفيك على المنحنى ثمّ تحديد المادة."
  }
},
{
  "id": "u7-o2-pyruvate-mito",
  "uniteId": "u7",
  "unitId": "u7",
  "engine": "squelette",
  "titre": "استهلاك O₂ بعد حقن حمض البيروفيك",
  "duree": "≈ 2 د",
  "ideeBac": "الميتوكوندري يستهلك O₂ فقط بوجود حمض البيروفيك لا الغلوكوز.",
  "defi": {
    "id": "u7-o2-pyruvate-mito",
    "uniteLabel": "الوحدة 7 · تحويل الطاقة الكيميائية الكامنة في الجزيئات العضوية",
    "unitId": "u7",
    "consigne": "حلّل تغيّر تركيز O₂ في معلق ميتوكوندري بعد حقن الغلوكوز ثمّ حمض البيروفيك.",
    "type": "courbe",
    "courbe": [
      {
        "x": 4,
        "y": 240
      },
      {
        "x": 40,
        "y": 240
      },
      {
        "x": 94,
        "y": 60
      }
    ],
    "points": [
      {
        "id": "p0",
        "x": 4,
        "y": 240,
        "label": "بداية"
      },
      {
        "id": "p1",
        "x": 40,
        "y": 240,
        "label": "حقن بيروفيك"
      },
      {
        "id": "p2",
        "x": 94,
        "y": 60,
        "label": "4 د"
      }
    ],
    "ruptureAttendueId": "p1",
    "tendanceAttendue": "baisse",
    "valeurDepartAttendue": "240",
    "valeurArriveeAttendue": "60",
    "uniteAttendue": "µmol/L",
    "choixValeurs": [
      "240",
      "60",
      "120",
      "0"
    ],
    "choixUnites": [
      "µmol/L",
      "و.إ",
      "%"
    ],
    "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
    "sujetLabel": "تركيز O₂ (µmol/L)",
    "domaines": [
      {
        "id": "avant",
        "label": "بعد حقن الغلوكوز",
        "labelCourt": "بعد الغلوكوز",
        "tendanceAttendue": "stable",
        "valeurAttendue": "240",
        "valeurDepartAttendue": "240",
        "valeurArriveeAttendue": "240"
      },
      {
        "id": "apres",
        "label": "بعد حقن حمض البيروفيك",
        "labelCourt": "بعد البيروفيك",
        "tendanceAttendue": "baisse",
        "valeurAttendue": "60",
        "valeurDepartAttendue": "240",
        "valeurArriveeAttendue": "60"
      }
    ],
    "axeXLabel": "الزمن (د)",
    "axeYLabel": "تركيز O₂ (µmol/L)",
    "yMin": 0,
    "yMax": 260,
    "graduationsY": [
      0,
      65,
      130,
      195,
      260
    ],
    "courbeValeurs": [
      {
        "x": 4,
        "val": 240,
        "etiquette": "240"
      },
      {
        "x": 40,
        "val": 240,
        "etiquette": "240"
      },
      {
        "x": 94,
        "val": 60,
        "etiquette": "60"
      }
    ],
    "etiquettesX": [
      {
        "x": 4,
        "label": "حقن غلوكوز"
      },
      {
        "x": 40,
        "label": "حقن بيروفيك"
      },
      {
        "x": 94,
        "label": "4 د"
      }
    ],
    "conclusions": [
      {
        "texte": "الميتوكوندري يستهلك O₂ عند توفير حمض البيروفيك ولا يستهلكه مع الغلوكوز وحده.",
        "correct": true,
        "feedback": "استنتاج صحيح يميّز الركيزة المستعملة."
      },
      {
        "texte": "نستنتج أنّ تركيز O₂ ينخفض من 240 إلى 60 µmol/L بعد حقن البيروفيك.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ غشاء الميتوكوندري غير نفوذ للغلوكوز فلا يدخلها مباشرةً.",
        "correct": false,
        "feedback": "تفسير بنيوي خارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u7-oligomycine-atp",
  "uniteId": "u7",
  "unitId": "u7",
  "engine": "squelette",
  "titre": "الأوليغوميسين وتركيب ATP الميتوكوندري",
  "duree": "≈ 2 د",
  "ideeBac": "إغلاق قناة ATP سنتاز يوقف تركيب ATP رغم توفر الركيزة وO₂.",
  "defi": {
    "id": "u7-oligomycine-atp",
    "uniteLabel": "الوحدة 7 · تحويل الطاقة الكيميائية الكامنة في الجزيئات العضوية",
    "unitId": "u7",
    "consigne": "قارن كمية ATP المركّبة في الميتوكوندري في وجود الأوليغوميسين وفي غيابه.",
    "type": "barres",
    "courbe": [],
    "points": [],
    "ruptureAttendueId": "p-temoin",
    "tendanceAttendue": "baisse",
    "valeurDepartAttendue": "100",
    "valeurArriveeAttendue": "6",
    "uniteAttendue": "و.إ",
    "choixValeurs": [
      "100",
      "6",
      "50",
      "0"
    ],
    "choixUnites": [
      "و.إ",
      "%",
      "µmol/L"
    ],
    "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
    "sujetLabel": "كمية ATP المركّبة (و.إ)",
    "domaines": [
      {
        "id": "temoin",
        "label": "ميتوكوندري شاهدة + بيروفيك + O₂",
        "labelCourt": "شاهد (100)",
        "tendanceAttendue": "stable",
        "valeurAttendue": "100",
        "valeurDepartAttendue": "100",
        "valeurArriveeAttendue": "100"
      },
      {
        "id": "oligo",
        "label": "مع الأوليغوميسين",
        "labelCourt": "أوليغوميسين (6)",
        "tendanceAttendue": "baisse",
        "valeurAttendue": "6",
        "valeurDepartAttendue": "100",
        "valeurArriveeAttendue": "6"
      }
    ],
    "axeXLabel": "الحالة",
    "axeYLabel": "كمية ATP المركّبة (و.إ)",
    "yMin": 0,
    "yMax": 100,
    "graduationsY": [
      0,
      25,
      50,
      75,
      100
    ],
    "courbeValeurs": [
      {
        "x": 18,
        "val": 100,
        "etiquette": "100"
      },
      {
        "x": 82,
        "val": 6,
        "etiquette": "6"
      }
    ],
    "etiquettesX": [
      {
        "x": 18,
        "label": "شاهد"
      },
      {
        "x": 82,
        "label": "أوليغوميسين"
      }
    ],
    "tendancesChoix": [
      {
        "id": "moins",
        "label": "أقلّ بكثير من الشاهد"
      },
      {
        "id": "temps",
        "label": "يتناقص تدريجيًا مع الزمن ↘"
      },
      {
        "id": "plus",
        "label": "أكبر من الشاهد"
      }
    ],
    "conclusions": [
      {
        "texte": "يُثبِّط الأوليغوميسين تركيب ATP في الميتوكوندري رغم توفر شروط التنفّس.",
        "correct": true,
        "feedback": "استنتاج صحيح يصف أثر المثبّط."
      },
      {
        "texte": "نستنتج أنّ كمية ATP تنخفض من 100 إلى 6 و.إ بوجود الأوليغوميسين.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ الأوليغوميسين يمنع دخول حمض البيروفيك إلى الميتوكوندري.",
        "correct": false,
        "feedback": "آلية خاطئة (الأوليغوميسين يستهدف ATP سنتاز) خارج «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u7-dnp-decouplant",
  "uniteId": "u7",
  "unitId": "u7",
  "engine": "stylo",
  "titre": "DNP مزيل الاقتران في الميتوكوندري",
  "duree": "≈ 3 د",
  "ideeBac": "DNP يبدّد تدرّج H⁺ فيستمر استهلاك O₂ دون تركيب ATP.",
  "defi": {
    "id": "u7-dnp-decouplant",
    "uniteLabel": "الوحدة 7 · تحويل الطاقة الكيميائية الكامنة في الجزيئات العضوية",
    "unitId": "u7",
    "probleme": "لماذا يستمر استهلاك O₂ في الميتوكوندري مع انعدام تركيب ATP بوجود DNP؟",
    "docA": "معلق ميتوكوندري + بيروفيك + O₂: شاهد ← استهلاك O₂ وتركيب ATP طبيعي | مع DNP ← استهلاك O₂ مرتفع جدًا وATP = 0.",
    "docB": "يجعل DNP الغشاء الداخلي للميتوكوندري نفوذًا للـ H⁺ فيتسرّب التدرّج البروتوني دون المرور عبر ATP سنتاز.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): أثر DNP على معلّق ميتوكوندري + بيروفيك + O₂",
      "colonnes": ["استهلاك O₂", "تركيب ATP"],
      "lignes": [
        { "enteteAr": "شاهد", "cellules": ["طبيعي", "طبيعي"] },
        { "enteteAr": "مع DNP", "cellules": ["مرتفع جدًا", "0"], "accent": "alerte" }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "مع DNP يرتفع استهلاك O₂ بينما ينعدم تركيب ATP في الميتوكوندري",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "DNP يجعل الغشاء الداخلي نفوذًا للـ H⁺ فيبدّد التدرّج البروتوني",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "آلية نفوذية H⁺ تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "DNP يوقف السلسلة التنفسية فينعدم استهلاك O₂ تمامًا",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! استهلاك O₂ ارتفع ولم ينعدم."
          }
        ]
      },
      {
        "question": "ما الأثر الجزيئي المباشر الموضّح في (ب)؟",
        "choix": [
          {
            "texte": "تسرّب H⁺ يبدّد التدرّج البروتوني فيمنع ATP سنتاز من فسفرة ADP",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "ينعدم تركيب ATP مباشرةً عند إضافة DNP إلى وسط الميتوكوندري",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (إزالة التدرّج البروتوني)!"
          },
          {
            "texte": "يثبّط DNP إنزيمات حلقة كريبس في ماتريس الميتوكوندري مباشرةً",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "الهدف الموثّق هو نفوذية الغشاء الداخلي للـ H⁺ لا حلقة كريبس."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "DNP يبدّد تدرّج H⁺ ← استمرار السلسلة واستهلاك O₂ ← لا مرور عبر ATP سنتاز فلا ATP",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن يزداد استهلاك O₂ بشدّة وينعدم تركيب ATP عند إضافة DNP.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون آلية تبدّد التدرّج البروتوني."
          },
          {
            "texte": "توقّف استهلاك O₂ تمامًا فأوقف تركيب ATP داخل الميتوكوندري.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! استهلاك O₂ استمرّ وازداد."
          }
        ]
      }
    ]
  }
},
{
  "id": "u7-oligomycine-atp-synthase",
  "uniteId": "u7",
  "unitId": "u7",
  "engine": "stylo",
  "titre": "الأوليغوميسين وإغلاق قناة ATP سنتاز",
  "duree": "≈ 3 د",
  "ideeBac": "إغلاق قناة F0 يراكم H⁺ فيُبطئ السلسلة التنفسية ويوقف الفسفرة.",
  "defi": {
    "id": "u7-oligomycine-atp-synthase",
    "uniteLabel": "الوحدة 7 · تحويل الطاقة الكيميائية الكامنة في الجزيئات العضوية",
    "unitId": "u7",
    "probleme": "لماذا يتناقص استهلاك O₂ أيضًا عند إغلاق قناة ATP سنتاز بالأوليغوميسين؟",
    "docA": "معلق ميتوكوندري فعّال: شاهد ← O₂ يُستهلك وATP يُركَّب | مع أوليغوميسين ← توقف تركيب ATP وتناقص واضح في استهلاك O₂.",
    "docB": "يغلق الأوليغوميسين قناة H⁺ في ATP سنتاز فيتراكم H⁺ في الفراغ بين الغشائين ويرتفع الضغط البروتوني.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): أثر الأوليغوميسين على معلّق ميتوكوندري فعّال",
      "colonnes": ["استهلاك O₂", "تركيب ATP"],
      "lignes": [
        { "enteteAr": "شاهد", "cellules": ["يُستهلك", "يُركَّب"] },
        { "enteteAr": "مع أوليغوميسين", "cellules": ["تناقص واضح", "توقّف"], "accent": "alerte" }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "الأوليغوميسين يوقف تركيب ATP ويُقلِّل استهلاك O₂ رغم سلامة السلسلة",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "الأوليغوميسين يغلق قناة H⁺ في ATP سنتاز فيتراكم البروتون",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "آلية إغلاق القناة وتراكم H⁺ تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "الأوليغوميسين يدمّر الغشاء الداخلي فيتسرّب H⁺ بحرية",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! المادة تغلق القناة ولا تجعل الغشاء نفوذًا."
          }
        ]
      },
      {
        "question": "ما الأثر الجزيئي المباشر الموضّح في (ب)؟",
        "choix": [
          {
            "texte": "إغلاق قناة H⁺ يراكم البروتونات فيرفع التدرّج فيُعيق ضخّ H⁺ وسريان الإلكترونات",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "يتوقّف استهلاك O₂ فور إضافة الأوليغوميسين",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (تراكم H⁺ وارتفاع الضغط البروتوني)!"
          },
          {
            "texte": "يمنع الأوليغوميسين نقل الإلكترونات بين نواقل السلسلة التنفسية",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "الهدف الموثّق هو قناة ATP سنتاز لا نواقل السلسلة."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "إغلاق قناة ATP سنتاز ← تراكم H⁺ ← تباطؤ السلسلة التنفسية ← انخفاض O₂ وتوقف ATP",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن الأوليغوميسين يقلّل استهلاك O₂ تدريجيًا ويوقف تركيب ATP.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون آلية تراكم H⁺ وكبح السلسلة."
          },
          {
            "texte": "زاد مرور H⁺ عبر ATP سنتاز فتسارع استهلاك O₂ لكن دون تركيب ATP.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! القناة أُغلقت ولم يزد المرور."
          }
        ]
      }
    ]
  }
},
{
  "id": "u7-correcteur-etapes-respiration",
  "uniteId": "u7",
  "unitId": "u7",
  "engine": "texte_schema",
  "titre": "عين المصحّح: مراحل التنفّس ومقرّاتها",
  "duree": "≈ 3 د",
  "ideeBac": "التحلل السكري هيولي وناقلات التنفّس هي NADH, H⁺ وFADH₂.",
  "defi": {
    "id": "u7-correcteur-etapes-respiration",
    "uniteLabel": "الوحدة 7 · تحويل الطاقة الكيميائية الكامنة في الجزيئات العضوية",
    "unitId": "u7",
    "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
    "type": "correcteur",
    "regleOr": "المصحّح الرسمي: خطآن منهجيان/علميان (−0.50 ن لكلّ منهما).",
    "etapes": [],
    "notesProposees": [
      0.5,
      1,
      1.5,
      2
    ],
    "segmentsCopie": [
      {
        "id": "seg1",
        "texte": "يحدث التحلّل السكري في الهيولى وينتج عنه حمض البيروفيك وجزيئتا ATP.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "يتمّ التحلّل السكري داخل ماتريس الميتوكوندري حيث تتوفّر إنزيماته.",
        "cout": 0.5,
        "explication": "خطأ علمي: التحلّل السكري يحدث في الهيولى (الجبلة الشفافة) لا في الماتريس (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "يدخل حمض البيروفيك إلى الميتوكوندري ليُهدم في حلقة كريبس.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "ينتج عن حلقة كريبس نواقل مرجعة من نوع نواقل التركيب الضوئي وجزيئتا ATP.",
        "cout": 0.5,
        "explication": "خطأ علمي: نواقل التنفّس هي NADH, H⁺ وFADH₂ وليس نواقل التركيب الضوئي (−0.50 ن)"
      },
      {
        "id": "seg5",
        "texte": "تُعاد أكسدة النواقل في السلسلة التنفسية فيُستهلك O₂ ويُركَّب ATP.",
        "cout": 0,
        "explication": "مقطع سليم."
      }
    ]
  }
},
{
  "id": "u7-correcteur-fermentations",
  "uniteId": "u7",
  "unitId": "u7",
  "engine": "texte_schema",
  "titre": "عين المصحّح: التخمّر الكحولي واللبني",
  "duree": "≈ 3 د",
  "ideeBac": "التخمّر لاهوائي بطاقة 2 ATP والكحولي فقط يحرّر CO₂.",
  "defi": {
    "id": "u7-correcteur-fermentations",
    "uniteLabel": "الوحدة 7 · تحويل الطاقة الكيميائية الكامنة في الجزيئات العضوية",
    "unitId": "u7",
    "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
    "type": "correcteur",
    "regleOr": "المصحّح الرسمي: خطآن منهجيان/علميان (−0.50 ن لكلّ منهما).",
    "etapes": [],
    "notesProposees": [
      0.5,
      1,
      1.5,
      2
    ],
    "segmentsCopie": [
      {
        "id": "seg1",
        "texte": "التخمّر مسلك لاهوائي يحدث في الهيولى بعد التحلّل السكري.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "يحتاج التخمّر الكحولي إلى O₂ ويُنتج حصيلة قدرها 38 ATP من الغلوكوز.",
        "cout": 0.5,
        "explication": "خطأ علمي: التخمّر لاهوائي ولا يحتاج O₂ وحصيلته 2 ATP فقط (الهدم الجزئي) (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "في التخمّر الكحولي يُحوَّل حمض البيروفيك إلى إيثانول مع تجديد NAD⁺.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "ينتج التخمّر اللبني في العضلة حمض اللبن مع تحرير غاز CO₂.",
        "cout": 0.5,
        "explication": "خطأ علمي: التخمّر اللبني لا يحرّر CO₂ (لا نزع كربوكسيل)؛ الذي يحرّر CO₂ هو الكحولي (−0.50 ن)"
      }
    ]
  }
}
];
