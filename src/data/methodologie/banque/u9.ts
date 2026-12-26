import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U9: BanqueDefi[] = [
  {
    "id": "u9-ondes-p-s-gutenberg",
    "uniteId": "u9",
    "unitId": "u9",
    "engine": "squelette",
    "titre": "سرعة الموجات S عند عمق 2900 km",
    "duree": "≈ 2 د",
    "ideeBac": "الموجات S لا تنتشر في السوائل ← اختفاؤها عند 2900 km يثبت الحالة السائلة للنواة الخارجية.",
    "defi": {
      "id": "u9-ondes-p-s-gutenberg",
      "uniteLabel": "الوحدة 9 · النشاط التكتوني للصفائح",
      "consigne": "حلّل تغيّر سرعة الموجات S عند عمق 2900 km.",
      "type": "courbe",
      "courbe": [
        {
          "x": 5,
          "y": 25
        },
        {
          "x": 70,
          "y": 15
        },
        {
          "x": 72,
          "y": 95
        },
        {
          "x": 95,
          "y": 95
        }
      ],
      "points": [
        {
          "id": "p700",
          "x": 5,
          "y": 25,
          "label": "700 km"
        },
        {
          "id": "p2900",
          "x": 70,
          "y": 15,
          "label": "2900 km",
          "estRupture": true
        },
        {
          "id": "p0",
          "x": 72,
          "y": 95,
          "label": "0"
        }
      ],
      "ruptureAttendueId": "p2900",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "7",
      "valeurArriveeAttendue": "0",
      "uniteAttendue": "km/s",
      "choixValeurs": [
        "7",
        "0",
        "6",
        "2900"
      ],
      "choixUnites": [
        "km/s",
        "km",
        "%"
      ],
      "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
      "sujetLabel": "سرعة الموجات S",
      "domaines": [
        {
          "id": "avant",
          "label": "من 700 إلى 2900 km (البرنس السفلي)",
          "labelCourt": "من 700 إلى 2900 km",
          "tendanceAttendue": "stable",
          "valeurAttendue": "7",
          "valeurDepartAttendue": "7",
          "valeurArriveeAttendue": "7"
        },
        {
          "id": "apres",
          "label": "عند 2900 km (انقطاع غوتنبرغ)",
          "labelCourt": "عند 2900 km",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "0",
          "valeurDepartAttendue": "7",
          "valeurArriveeAttendue": "0"
        }
      ],
      "axeXLabel": "العمق (km)",
      "axeYLabel": "سرعة الموجات S (km/s)",
      "courbeValeurs": [
        {
          "x": 8,
          "val": 6,
          "etiquette": "6"
        },
        {
          "x": 68,
          "val": 7,
          "etiquette": "7"
        },
        {
          "x": 90,
          "val": 0,
          "etiquette": "0"
        }
      ],
      "yMin": 0,
      "yMax": 8,
      "graduationsY": [
        0,
        2,
        4,
        6,
        8
      ],
      "etiquettesX": [
        {
          "x": 8,
          "label": "700"
        },
        {
          "x": 68,
          "label": "2900"
        },
        {
          "x": 90,
          "label": "3500"
        }
      ],
      "conclusions": [
        {
          "texte": "يوجد انقطاع رئيسي عند عمق 2900 km (غوتنبرغ) يفصل بين وسط صلب ووسط سائل (النواة الخارجية).",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ سرعة الموجات S هبطت من 7 إلى 0 km/s عند 2900 km.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ النواة الداخلية صلبة ومكوّنة من الحديد والنيكل تحت ضغط مرتفع.",
          "correct": false,
          "feedback": "معلومة تفسيرية خارج سؤال «حلّل» والوثيقة! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u9-dorsale-magnetisme",
    "uniteId": "u9",
    "unitId": "u9",
    "engine": "stylo",
    "titre": "تناظر البازلت والاختلالات المغناطيسية",
    "duree": "≈ 2 د",
    "ideeBac": "تناظر عمر البازلت + سمك الرسوبيات + الاختلالات المغناطيسية = برهان توسّع قاع المحيط عند الظهرة.",
    "defi": {
      "id": "u9-dorsale-magnetisme",
      "uniteLabel": "الوحدة 9 · النشاط التكتوني للصفائح",
      "probleme": "كيف تثبت دراسة قاع المحيط الأطلسي حدوث توسّع مستمرّ لقاع المحيط وتباعد القارات؟",
      "docA": "يزداد عمر بازلت قاع المحيط وسمك الرسوبيات بانتظام وتناظر على جانبي محور الظهرة كلّما ابتعدنا عنها.",
      "docB": "تسجّل صخور البازلت الغنية بالمغنيتيت عند تبرّدها اتجاه الحقل المغناطيسي الأرضي (موجب/سالب)، فتشكل أحزمة مغناطيسية متناظرة تمامًا على جانبي الظهرة.",
      "visuel": {
        "kind": "couches_bandes",
        "orientation": "symetrique",
        "titreAr": "الوثيقة (أ): توزّع عمر البازلت وسمك الرسوبيات جانبي محور الظهرة",
        "sousTitreAr": "تمثيل تخطيطي متناظر على جانبي محور الظهرة المحيطية",
        "axeCentralAr": "محور الظهرة",
        "flecheDirectionAr": "تزايد عمر البازلت وسمك الرسوبيات",
        "afficherLegendeMagnetique": false,
        "bandes": [
          { "largeurRel": 1, "signe": 1, "ageLabelCourt": "حديث" },
          { "largeurRel": 1, "signe": -1 },
          { "largeurRel": 1.1, "signe": 1, "ageLabelCourt": "أقدم" },
          { "largeurRel": 1, "signe": -1 },
          { "largeurRel": 1.2, "signe": 1, "ageLabelCourt": "الأقدم" }
        ],
        "noteBasAr": "كلّما ابتعدنا عن محور الظهرة يزداد عمر البازلت وسمك الرسوبيات بانتظام وتناظر على الجانبين."
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "تتشكّل القشرة المحيطية الحديثة عند محور الظهرة وتُدفع الأقدم تدريجيًا نحو الجانبين",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يحتوي البازلت على معدن المغنيتيت الذي يسجّل اتجاه الحقل المغناطيسي عند نقطة كوري",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "تسجيل المغنيتيت للحقل المغناطيسي يظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "أقدم صخور قاع المحيط تقع مباشرةً في محور الظهرة",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! الشكل (أ) يثبت أن الأحدث عند المحور والأقدم عند الجانبين."
            }
          ]
        },
        {
          "question": "ماذا يضيف الشكل (ب)؟",
          "choix": [
            {
              "texte": "تدفّق الماغما البازلتية المستمرّ وتبرّدها عبر فترات انقلاب الحقل المغناطيسي يُنتج أشرطة متناظرة تُدفع جانبيًا",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "تتباعد قارتا إفريقيا وأمريكا الجنوبية تلقائيًا عبر قاع المحيط الأطلسي مع الزمن",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق آلية تسجيل الاختلالات المغناطيسية والتدفق المستمر (0.75 ن)!"
            },
            {
              "texte": "تنتج الأشرطة المغناطيسية عن غوص القشرة المحيطية القديمة تحت القارة المجاورة",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "هذا يصف الغوص لا تكوّن القشرة عند الظهرة."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "تناظر عمر البازلت والأحزمة المغناطيسية جانبي الظهرة يثبت تجدّد القشرة في المحور وتباعدها ← توسّع قاع المحيط.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن القشرة المحيطية الحديثة تتكوّن أساسًا من صخور بازلتية صلبة متناظرة على جانبي الظهرة.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا يذكر معلومة ناقصة ولا يجيب عن توسّع قاع المحيط."
            },
            {
              "texte": "سمك الرسوبيات البحرية ينعدم تمامًا كلّما ابتعدنا أكثر عن محور الظهرة المحيطية الوسطى.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض مع الشكل (أ): السمك يزداد بالابتعاد عن الظهرة."
            }
          ]
        }
      ]
    }
  }
,
{
  "id": "u9-moho-gutenberg-noyau",
  "uniteId": "u9",
  "unitId": "u9",
  "engine": "poches",
  "titre": "انقطاعات موهو وغوتنبرغ وطبيعة النواة",
  "duree": "≈ 2 د",
  "ideeBac": "تغيّر سرعة P وS يحدّد موهو وغوتنبرغ وتوقّف S يدلّ على نواة خارجية سائلة.",
  "defi": {
    "id": "u9-moho-gutenberg-noyau",
    "uniteLabel": "الوحدة 9 · التكتونية العامة",
    "unitId": "u9",
    "consigneJetons": [
      "باستغلال",
      "منحنى",
      "تغيّر",
      "سرعة",
      "الموجات",
      "الزلزالية",
      "P",
      "وS",
      "بدلالة",
      "العمق،",
      "حدّد",
      "عمق",
      "انقطاعي",
      "موهو",
      "وغوتنبرغ،",
      "ثمّ",
      "استنتج",
      "طبيعة",
      "النواة",
      "الخارجية."
    ],
    "requiredTokens": [
      "باستغلال منحنى تغيّر سرعة الموجات الزلزالية P وS بدلالة العمق،",
      "حدّد عمق انقطاعي موهو وغوتنبرغ،",
      "استنتج طبيعة النواة الخارجية."
    ],
    "optionalContextTokens": [],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "blocs": [
      {
        "id": "b1",
        "label": "استغلال المنحنى وتحديد عمقي موهو وغوتنبرغ",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "تحديد الانقطاعين بالقيم",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "استنتاج طبيعة النواة الخارجية (سائلة)",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال منحنى تغيّر سرعة الموجات…",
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
          "planStepAr": "استغلال المنحنى وتحديد عمقي موهو وغوتنبرغ",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "determiner",
          "labelAr": "الفعل الإجرائي «حدّد»",
          "planStepAr": "تحديد الانقطاعين بالقيم",
          "tokenIds": [
            "حدّد"
          ]
        },
        {
          "id": "conclure",
          "labelAr": "الفعل الإجرائي «استنتج»",
          "planStepAr": "استنتاج طبيعة النواة الخارجية (سائلة)",
          "tokenIds": [
            "استنتج"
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
        "texte": "باستغلال منحنى تغيّر سرعة الموجات الزلزالية P وS بدلالة العمق،",
        "type": "trigger",
        "plan": "استغلال المنحنى وتحديد عمقي موهو وغوتنبرغ"
      },
      {
        "id": "s2",
        "texte": " ترتفع السرعة ثمّ تنقطع عند 30 km وعند 2900 km حيث تختفي S، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "حدّد عمق انقطاعي موهو وغوتنبرغ،",
        "type": "trigger",
        "plan": "تحديد الانقطاعين بالقيم"
      },
      {
        "id": "s4",
        "texte": " موهو نحو 30 km وغوتنبرغ 2900 km، ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "استنتج طبيعة النواة الخارجية.",
        "type": "trigger",
        "plan": "استنتاج طبيعة النواة الخارجية (سائلة)"
      }
    ],
    "copiePiegee": "تتكوّن الكرة الأرضية من القشرة والبرنس والنواة، والنواة الخارجية سائلة لأنّ الموجات S لا تعبرها.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — وصف طبقات الأرض دون تحديد عمقي موهو وغوتنبرغ من المنحنى",
        "correct": true,
        "feedback": "أهمل استغلال قيم الانقطاعات وذكر طبقات عامة فقط."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة لأنّه استنتج أنّ النواة الخارجية سائلة بشكل صحيح",
        "correct": false,
        "feedback": "الاستنتاج صحيح لكن غاب تحديد عمقي الانقطاعين من الوثيقة."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ معرفة طبقات الأرض كافية للإجابة",
        "correct": false,
        "feedback": "التعليمة فرضت استغلال المنحنى وتحديد العمقين."
      }
    ],
    "feedbackPiege": "ذكر طبقات الأرض دون استغلال أعماق الانقطاعين من المنحنى."
  }
},
{
  "id": "u9-expansion-atlantique",
  "uniteId": "u9",
  "unitId": "u9",
  "engine": "poches",
  "titre": "اتساع قاع المحيط الأطلسي",
  "duree": "≈ 2 د",
  "ideeBac": "تماثل عمر الصخور وسمك الرسوبيات على جانبي الظهرة يبرهن توسّع قاع المحيط.",
  "defi": {
    "id": "u9-expansion-atlantique",
    "uniteLabel": "الوحدة 9 · التكتونية العامة",
    "unitId": "u9",
    "consigneJetons": [
      "باستغلال",
      "الوثيقة",
      "(2)،",
      "برهن",
      "أنّ",
      "قاع",
      "المحيط",
      "الأطلسي",
      "في",
      "توسّع",
      "مستمرّ،",
      "ثمّ",
      "فسّر",
      "تماثل",
      "عمر",
      "الصخور",
      "على",
      "جانبي",
      "الظهرة."
    ],
    "requiredTokens": [
      "باستغلال الوثيقة (2)،",
      "برهن أنّ قاع المحيط الأطلسي في توسّع مستمرّ،",
      "فسّر تماثل عمر الصخور على جانبي الظهرة."
    ],
    "optionalContextTokens": [],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "blocs": [
      {
        "id": "b1",
        "label": "استغلال الوثيقة (2): تماثل العمر والسمك",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "البرهنة على توسّع قاع المحيط",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "تفسير التماثل بتشكّل بازلت جديد من المحور",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال الوثيقة (2)،…",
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
          "planStepAr": "استغلال الوثيقة (2): تماثل العمر والسمك",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "prouver",
          "labelAr": "الفعل الإجرائي «برهن»",
          "planStepAr": "البرهنة على توسّع قاع المحيط",
          "tokenIds": [
            "برهن"
          ]
        },
        {
          "id": "expliquer",
          "labelAr": "الفعل الإجرائي «فسّر»",
          "planStepAr": "تفسير التماثل بتشكّل بازلت جديد من المحور",
          "tokenIds": [
            "فسّر"
          ]
        }
      ],
      "toleratedTokenIds": [
        "الوثيقة",
        "(2)،",
        "ثمّ"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "باستغلال الوثيقة (2)،",
        "type": "trigger",
        "plan": "استغلال الوثيقة (2): تماثل العمر والسمك"
      },
      {
        "id": "s2",
        "texte": " يزداد عمر الصخور وسمك الرسوبيات بتناظر على جانبي المحور، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "برهن أنّ قاع المحيط الأطلسي في توسّع مستمرّ،",
        "type": "trigger",
        "plan": "البرهنة على توسّع قاع المحيط"
      },
      {
        "id": "s4",
        "texte": " فالقشرة الأحدث عند المحور والأقدم عند الحواف، ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "فسّر تماثل عمر الصخور على جانبي الظهرة.",
        "type": "trigger",
        "plan": "تفسير التماثل بتشكّل بازلت جديد من المحور"
      }
    ],
    "copiePiegee": "يصعد الماغما من محور الظهرة فيتصلّب مكوّنًا بازلتًا جديدًا يدفع القاع القديم إلى الجانبين.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — شرح صعود الماغما دون استغلال تماثل العمر والسمك من الوثيقة",
        "correct": true,
        "feedback": "بدأ بالتفسير وأهمل استغلال معطيات التماثل ثمّ البرهنة."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة لأنّه فسّر تشكّل البازلت الجديد عند محور الظهرة",
        "correct": false,
        "feedback": "التفسير جزئي لكن غابت البرهنة المبنية على معطيات الوثيقة."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ توسّع قاع المحيط معلومة معروفة",
        "correct": false,
        "feedback": "المعلومة معروفة لكن التعليمة تطلب البرهنة بالوثيقة."
      }
    ],
    "feedbackPiege": "فسّر بالماغما مباشرةً دون استغلال تماثل عمر الصخور وسمك الرسوبيات."
  }
},
{
  "id": "u9-vitesse-expansion-ridges",
  "uniteId": "u9",
  "unitId": "u9",
  "engine": "squelette",
  "titre": "سرعة توسّع الأطلسي مقارنة بالهادي",
  "duree": "≈ 2 د",
  "ideeBac": "الظهرات تتوسّع بسرعات مختلفة حسب المحيط.",
  "defi": {
    "id": "u9-vitesse-expansion-ridges",
    "uniteLabel": "الوحدة 9 · التكتونية العامة",
    "unitId": "u9",
    "consigne": "قارن سرعة توسّع ظهرة الأطلسي بسرعة توسّع ظهرة الهادي.",
    "type": "barres",
    "courbe": [],
    "points": [],
    "ruptureAttendueId": "p-temoin",
    "tendanceAttendue": "hausse",
    "valeurDepartAttendue": "2",
    "valeurArriveeAttendue": "10",
    "uniteAttendue": "cm/an",
    "choixValeurs": [
      "2",
      "10",
      "5",
      "0"
    ],
    "choixUnites": [
      "cm/an",
      "km/s",
      "%"
    ],
    "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
    "sujetLabel": "سرعة التوسّع (cm/an)",
    "domaines": [
      {
        "id": "temoin",
        "label": "ظهرة الأطلسي (شاهد)",
        "labelCourt": "الأطلسي (2)",
        "tendanceAttendue": "stable",
        "valeurAttendue": "2",
        "valeurDepartAttendue": "2",
        "valeurArriveeAttendue": "2"
      },
      {
        "id": "pacifique",
        "label": "ظهرة الهادي",
        "labelCourt": "الهادي (10)",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "10",
        "valeurDepartAttendue": "2",
        "valeurArriveeAttendue": "10"
      }
    ],
    "axeXLabel": "الظهرة",
    "axeYLabel": "سرعة التوسّع (cm/an)",
    "yMin": 0,
    "yMax": 12,
    "graduationsY": [
      0,
      3,
      6,
      9,
      12
    ],
    "courbeValeurs": [
      {
        "x": 18,
        "val": 2,
        "etiquette": "2"
      },
      {
        "x": 82,
        "val": 10,
        "etiquette": "10"
      }
    ],
    "etiquettesX": [
      {
        "x": 18,
        "label": "ظهرة الأطلسي"
      },
      {
        "x": 82,
        "label": "ظهرة الهادي"
      }
    ],
    "tendancesChoix": [
      {
        "id": "plus",
        "label": "أكبر بكثير من الشاهد"
      },
      {
        "id": "temps",
        "label": "يتناقص تدريجيًا مع الزمن ↘"
      },
      {
        "id": "moins",
        "label": "أقلّ من الشاهد"
      }
    ],
    "conclusions": [
      {
        "texte": "تتوسّع ظهرة الهادي أسرع بكثير من ظهرة الأطلسي.",
        "correct": true,
        "feedback": "استنتاج صحيح يعبّر عن اختلاف سرعة التوسّع."
      },
      {
        "texte": "نستنتج أنّ سرعة التوسّع ترتفع من 2 إلى 10 cm/an.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ الماغما أكثر لزوجة تحت الهادي فترفع سرعة التوسّع.",
        "correct": false,
        "feedback": "تفسير خارج المعطيات وخارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u9-sediment-thickness-ridge",
  "uniteId": "u9",
  "unitId": "u9",
  "engine": "squelette",
  "titre": "سمك الرسوبيات والابتعاد عن الظهرة",
  "duree": "≈ 2 د",
  "ideeBac": "ازدياد سمك الرسوبيات بعيدًا عن المحور يدلّ على قدم القشرة هناك.",
  "defi": {
    "id": "u9-sediment-thickness-ridge",
    "uniteLabel": "الوحدة 9 · التكتونية العامة",
    "unitId": "u9",
    "consigne": "حلّل تغيّر سمك الرسوبيات البحرية بدلالة البعد عن محور الظهرة.",
    "type": "courbe",
    "courbe": [
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 50,
        "y": 220
      },
      {
        "x": 94,
        "y": 450
      }
    ],
    "points": [
      {
        "id": "p0",
        "x": 4,
        "y": 0,
        "label": "0 km"
      },
      {
        "id": "p1",
        "x": 50,
        "y": 220,
        "label": "600 km"
      },
      {
        "id": "p2",
        "x": 94,
        "y": 450,
        "label": "1200 km"
      }
    ],
    "ruptureAttendueId": "p1",
    "tendanceAttendue": "hausse",
    "valeurDepartAttendue": "0",
    "valeurArriveeAttendue": "450",
    "uniteAttendue": "m",
    "choixValeurs": [
      "0",
      "220",
      "450",
      "100"
    ],
    "choixUnites": [
      "m",
      "km",
      "cm/an"
    ],
    "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
    "sujetLabel": "سمك الرسوبيات (m)",
    "domaines": [
      {
        "id": "avant",
        "label": "من 0 إلى 600 km",
        "labelCourt": "0–600 km",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "220",
        "valeurDepartAttendue": "0",
        "valeurArriveeAttendue": "220"
      },
      {
        "id": "apres",
        "label": "من 600 إلى 1200 km",
        "labelCourt": "600–1200 km",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "450",
        "valeurDepartAttendue": "220",
        "valeurArriveeAttendue": "450"
      }
    ],
    "axeXLabel": "البعد عن محور الظهرة (km)",
    "axeYLabel": "سمك الرسوبيات (m)",
    "yMin": 0,
    "yMax": 500,
    "graduationsY": [
      0,
      125,
      250,
      375,
      500
    ],
    "courbeValeurs": [
      {
        "x": 4,
        "val": 0,
        "etiquette": "0"
      },
      {
        "x": 50,
        "val": 220,
        "etiquette": "220"
      },
      {
        "x": 94,
        "val": 450,
        "etiquette": "450"
      }
    ],
    "etiquettesX": [
      {
        "x": 4,
        "label": "0 km"
      },
      {
        "x": 50,
        "label": "600 km"
      },
      {
        "x": 94,
        "label": "1200 km"
      }
    ],
    "conclusions": [
      {
        "texte": "يزداد سمك الرسوبيات كلّما ابتعدنا عن محور الظهرة فالقشرة الأبعد أقدم.",
        "correct": true,
        "feedback": "استنتاج صحيح يربط السمك بالبعد."
      },
      {
        "texte": "نستنتج أنّ سمك الرسوبيات يرتفع من 0 إلى 450 m عند 1200 km.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ التيارات البحرية تنقل الرسوبيات نحو المحور فتتراكم هناك.",
        "correct": false,
        "feedback": "تفسير عكس المعطى وخارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u9-lvz-lithosphere",
  "uniteId": "u9",
  "unitId": "u9",
  "engine": "stylo",
  "titre": "LVZ وتحديد قاعدة الليتوسفير",
  "duree": "≈ 3 د",
  "ideeBac": "انخفاض سرعة P وS مع استمرار S يدلّ على أستينوسفير لدن لا سائل.",
  "defi": {
    "id": "u9-lvz-lithosphere",
    "uniteLabel": "الوحدة 9 · التكتونية العامة",
    "unitId": "u9",
    "probleme": "كيف يسمح اكتشاف LVZ بتحديد الحدّ السفلي لليتوسفير؟",
    "docA": "بين 100 و250 km: تنخفض سرعة الموجات P وS انخفاضًا مفاجئًا، لكن موجات S تستمر في الانتشار.",
    "docB": "صخور الأستينوسفير في هذا المجال صلبة مرنة لدنة (جزئيًا منصهرة) وليست سائلة كليًا.",
    "visuel": {
      "kind": "courbe",
      "titreAr": "الوثيقة (أ): تغيّر سرعة الموجات P وS بدلالة العمق (منطقة LVZ)",
      "sousTitreAr": "رسم تخطيطي نوعي يبرز الانخفاض المفاجئ بين 100 km و 250 km",
      "axeX": {
        "labelAr": "العمق",
        "unite": "km",
        "min": 0,
        "max": 350,
        "ticks": [0, 100, 250, 350]
      },
      "axeY": {
        "labelAr": "السرعة النسبية للموجات",
        "unite": "و.إ",
        "min": 0,
        "max": 10,
        "ticks": [0, 2, 4, 6, 8, 10]
      },
      "marqueurs": [
        { "x": 100, "labelCourt": "100 km", "couleur": "rose" },
        { "x": 250, "labelCourt": "250 km", "couleur": "rose" }
      ],
      "series": [
        {
          "id": "ondes-p",
          "labelAr": "الموجات P",
          "couleur": "bleu",
          "points": [
            [0, 6.5],
            [50, 7.2],
            [100, 7.8],
            [130, 6.0],
            [210, 6.1],
            [250, 7.6],
            [350, 8.6]
          ]
        },
        {
          "id": "ondes-s",
          "labelAr": "الموجات S",
          "couleur": "ambre",
          "points": [
            [0, 3.6],
            [50, 4.1],
            [100, 4.5],
            [130, 3.0],
            [210, 3.1],
            [250, 4.3],
            [350, 4.9]
          ]
        }
      ],
      "noteBasAr": "تمثيل نوعي (و.إ) لتغيّر سرعة الموجات P وS بين 100 km و 250 km."
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "بين 100 و250 km تنخفض سرعة P وS فجأة مع استمرار انتشار S",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "الأستينوسفير صلبة مرنة لدنة وليست سائلة كليًا",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "الحالة الفيزيائية للأستينوسفير تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "تختفي موجات S في هذا المجال مثل النواة الخارجية",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الشكل (أ) يصرّح بأنّ S تستمر في الانتشار."
          }
        ]
      },
      {
        "question": "ما الدلالة الفيزيائية المباشرة الموضّحة في (ب)؟",
        "choix": [
          {
            "texte": "لدونة الأستينوسفير تفسّر انخفاض السرعة دون انعدام S في LVZ",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن LVZ تمثّل الحدّ السفلي لليتوسفير",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الفيزيائية (لدونة/استمرار S)!"
          },
          {
            "texte": "الوسط سائل كليًا في LVZ فيمنع مرور الموجات P",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "المعطى يثبت أنّ الوسط ليس سائلًا كليًا وأنّ P مستمرة."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "انخفاض سرعة P وS مع استمرار S ← أستينوسفير لدن ← LVZ تحدّد قاعدة الليتوسفير الصلب",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن LVZ توجد بين 100 و250 km تحت السطح.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لعمق (أ) دون استنتاج قاعدة الليتوسفير."
          },
          {
            "texte": "اختفاء S في LVZ يثبت أنّ الليتوسفير ينتهي بصخور سائلة.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! S مستمرة والوسط لدن لا سائل."
          }
        ]
      }
    ]
  }
},
{
  "id": "u9-paleomag-apparent-pole",
  "uniteId": "u9",
  "unitId": "u9",
  "engine": "stylo",
  "titre": "القطب المغناطيسي الظاهري وحركة القارات",
  "duree": "≈ 3 د",
  "ideeBac": "تطابق مساري القطب بعد تقريب القارتين يثبت حركة القارات لا القطب.",
  "defi": {
    "id": "u9-paleomag-apparent-pole",
    "uniteLabel": "الوحدة 9 · التكتونية العامة",
    "unitId": "u9",
    "probleme": "كيف يفسّر اختلاف مساري القطب الظاهري المسجَّلين في قارتين؟",
    "docA": "صخور أمريكا الشمالية وأوراسيا تسجّل مسارين مختلفين للقطب المغناطيسي الشمالي خلال 500 مليون سنة.",
    "docB": "للقطب المغناطيسي موقع وحيد في كلّ زمن جيولوجي؛ عند تقريب القارتين هندسيًا يتطابق المساران.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): تسجيلات القطب المغناطيسي الشمالي الظاهري خلال 500 Ma",
      "sousTitreAr": "مقارنة المسارين المسجَّلين في صخور قارتين خلال الفترة نفسها",
      "colonnes": ["أمريكا الشمالية", "أوراسيا"],
      "lignes": [
        {
          "enteteAr": "المدّة الجيولوجية",
          "cellules": ["خلال 500 Ma", "خلال 500 Ma"]
        },
        {
          "enteteAr": "الصخور المدروسة",
          "cellules": ["صخور قارية مسجِّلة للمغناطيسية", "صخور قارية مسجِّلة للمغناطيسية"]
        },
        {
          "enteteAr": "مسار القطب المسجَّل",
          "cellules": ["مسار ظاهري مستقلّ", "مسار ظاهري مختلف عن الأوّل"],
          "accent": "alerte"
        }
      ],
      "noteBasAr": "تُظهر التسجيلات مسارين مختلفين للقطب المغناطيسي الشمالي خلال المدّة نفسها."
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "مسارا القطب الظاهري المسجَّلان من القارتين مختلفان خلال الفترة نفسها",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "عند تقريب القارتين يتطابق المساران في مسار واحد",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "نتيجة التقريب الهندسي تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "للأرض قطبان مغناطيسيان شماليان في الوقت نفسه",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! التعدد مستحيل فيزيائيًا وهو ما يطرح الإشكال."
          }
        ]
      },
      {
        "question": "ما الاستنتاج المباشر من المعطى (ب)؟",
        "choix": [
          {
            "texte": "وحدانية القطب وتطابق المسارين بعد التقريب يثبت حركة القارتين",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن القارات هي التي تحرّكت عبر الأزمنة الجيولوجية الطويلة",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق دليل التطابق بعد التقريب ووحدانية القطب!"
          },
          {
            "texte": "القطب المغناطيسي هو الذي غيّر موقعه بين القارتين عبر الزمن",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "المعطى (ب) ينفي تعدّد مواقع القطب في الزمن نفسه."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "مساران مختلفان + قطب وحيد + تطابق بعد تقريب القارتين ← القارات تحرّكت لا القطب",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن اختلاف المسارين يدلّ على حركة القارات.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "استنتاج عام دون ذكر وحدانية القطب ودليل التطابق."
          },
          {
            "texte": "تغيّر موقع القطب المغناطيسي أنتج مسارين مختلفين للقارتين الثابتتين.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! التطابق بعد التقريب يثبت العكس."
          }
        ]
      }
    ]
  }
},
{
  "id": "u9-correcteur-ondes-structure",
  "uniteId": "u9",
  "unitId": "u9",
  "engine": "texte_schema",
  "titre": "عين المصحّح: الموجات الزلزالية وبنية الأرض",
  "duree": "≈ 3 د",
  "ideeBac": "S لا تعبر السوائل والليتوسفير = قشرة + برنس علوي صلب.",
  "defi": {
    "id": "u9-correcteur-ondes-structure",
    "uniteLabel": "الوحدة 9 · التكتونية العامة",
    "unitId": "u9",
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
        "texte": "تنتشر الموجات P في الأوساط الصلبة والسائلة وتزداد سرعتها عمومًا مع العمق.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "تعبر الموجات S النواة الخارجية السائلة بسرعة ثابتة دون أن تتباطأ.",
        "cout": 0.5,
        "explication": "خطأ علمي: الموجات S لا تنتشر في السوائل فتتوقّف عند النواة الخارجية (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "سمح تتبّع هذه الموجات بتحديد انقطاعات تفصل أغلفة الأرض.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "تتكوّن الليتوسفير من القشرة فقط دون أيّ جزء من البرنس العلوي.",
        "cout": 0.5,
        "explication": "خطأ علمي: الليتوسفير = القشرة + الجزء العلوي الصلب من البرنس (−0.50 ن)"
      }
    ]
  }
},
{
  "id": "u9-correcteur-paleomag-dorsale",
  "uniteId": "u9",
  "unitId": "u9",
  "engine": "texte_schema",
  "titre": "عين المصحّح: المغناطيسية القديمة والظهرات",
  "duree": "≈ 3 د",
  "ideeBac": "أحدث البازلت عند المحور والمجال المغناطيسي ينقلب دورياً.",
  "defi": {
    "id": "u9-correcteur-paleomag-dorsale",
    "uniteLabel": "الوحدة 9 · التكتونية العامة",
    "unitId": "u9",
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
        "texte": "يسجّل البازلت المتصلّب عند الظهرة اتجاه المجال المغناطيسي وقت تبريده.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "توجد أقدم الصخور البازلتية عند محور الظهرة بينما الأحدث عند الحواف.",
        "cout": 0.5,
        "explication": "خطأ علمي: العكس صحيح — الأحدث عند المحور والأقدم يبتعد نحو الحواف (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "تظهر شذوذات مغناطيسية متناظرة على جانبي محور الظهرة.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "بقي المجال المغناطيسي الأرضي ثابت القطبية منذ تشكّل الأرض.",
        "cout": 0.5,
        "explication": "خطأ علمي: المجال المغناطيسي عرف انعكاسات قطبية متكررة عبر الأزمنة الجيولوجية (−0.50 ن)"
      }
    ]
  }
}
];
