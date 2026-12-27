import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U4: BanqueDefi[] = [
  {
    "id": "u4-vih-lt4-anticorps",
    "uniteId": "u4",
    "unitId": "u4",
    "engine": "squelette",
    "titre": "تطوّر LT4 أثناء الإصابة بـ VIH",
    "duree": "≈ 2 د",
    "ideeBac": "انهيار LT4 دون عتبة 200 خلية/مم³ = مرحلة العجز المناعي المكتسب.",
    "defi": {
      "id": "u4-vih-lt4-anticorps",
      "sanad": "يستهدف فيروس VIH الخلايا اللمفاوية التائية المساعدة (LT4) التي تمثّل محور التنسيق في الاستجابة المناعية النوعية. لمتابعة تطوّر الإصابة الفيروسية، قيس عدد هذه الخلايا خلال المراحل المختلفة بعد العدوى.",
      "uniteLabel": "الوحدة 4 · دور البروتينات في الدفاع عن الذات",
      "consigne": "حلّل تطوّر عدد خلايا LT4 بدلالة الزمن بعد الإصابة بفيروس VIH.",
      "type": "courbe",
      "courbe": [
        {
          "x": 5,
          "y": 10
        },
        {
          "x": 25,
          "y": 35
        },
        {
          "x": 95,
          "y": 85
        }
      ],
      "points": [
        {
          "id": "p0",
          "x": 5,
          "y": 10,
          "label": "0"
        },
        {
          "id": "p1",
          "x": 25,
          "y": 35,
          "label": "1 سنة",
          "estRupture": true
        },
        {
          "id": "p10",
          "x": 95,
          "y": 85,
          "label": "10 سنوات"
        }
      ],
      "ruptureAttendueId": "p1",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "700",
      "valeurArriveeAttendue": "150",
      "uniteAttendue": "خلية/مم³",
      "choixValeurs": [
        "1000",
        "700",
        "150",
        "200"
      ],
      "choixUnites": [
        "خلية/مم³",
        "و.إ",
        "%"
      ],
      "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير آلية الفيروس.",
      "sujetLabel": "عدد خلايا LT4",
      "domaines": [
        {
          "id": "avant",
          "label": "من 0 إلى 1 سنة (الإصابة الأولية)",
          "labelCourt": "من 0 إلى 1 سنة",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "700",
          "valeurDepartAttendue": "1000",
          "valeurArriveeAttendue": "700"
        },
        {
          "id": "apres",
          "label": "من 1 إلى 10 سنوات (نحو العجز المناعي)",
          "labelCourt": "من 1 إلى 10 سنوات",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "150",
          "valeurDepartAttendue": "700",
          "valeurArriveeAttendue": "150"
        }
      ],
      "axeXLabel": "الزمن (سنوات)",
      "axeYLabel": "عدد خلايا LT4 (خلية/مم³)",
      "courbeValeurs": [
        {
          "x": 4,
          "val": 1000,
          "etiquette": "1000"
        },
        {
          "x": 25,
          "val": 700,
          "etiquette": "700"
        },
        {
          "x": 95,
          "val": 150,
          "etiquette": "150"
        }
      ],
      "yMin": 0,
      "yMax": 1000,
      "graduationsY": [
        0,
        250,
        500,
        750,
        1000
      ],
      "etiquettesX": [
        {
          "x": 4,
          "label": "0"
        },
        {
          "x": 25,
          "label": "1"
        },
        {
          "x": 95,
          "label": "10"
        }
      ],
      "conclusions": [
        {
          "texte": "يؤدّي تطوّر الإصابة بفيروس VIH إلى انهيار تدريجي في عدد خلايا LT4 (عجز مناعي).",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ عدد LT4 انخفض من 700 إلى 150 خلية/مم³.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ الفيروس يتكامل عبر gp120 مع المستقبل CD4 وينسخ مادّته بالنسخ العكسي.",
          "correct": false,
          "feedback": "آلية دخول الفيروس تفسير خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  }
,
{
  "id": "u4-vih-correcteur",
  "uniteId": "u4",
  "unitId": "u4",
  "engine": "texte_schema",
  "titre": "عين المصحّح: VIH وتعاون LT4",
  "duree": "≈ 2 د",
  "ideeBac": "VIH يستهدف LT4 (يحمل CD4) فينعدم IL-2 فتنهار الاستجابة الخلطية والخلوية معًا.",
  "defi": {
    "id": "u4-vih-correcteur",
    "uniteLabel": "الوحدة 4 · دور البروتينات في الدفاع عن الذات",
    "unitId": "u4",
    "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
    "type": "correcteur",
    "regleOr": "المصحّح الرسمي: خطآن منهجيان/علميان (−0.50 ن لكلّ منهما).",
    "etapes": [],
    "segmentsCopie": [
      {
        "id": "seg1",
        "texte": "يخترق فيروس VIH الخلية المضيفة ويحوّل ARN الفيروسي إلى ADN مندمج.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "يستهدف VIH اللمفاويات LT8 لأنّ غشاءها يحمل مؤشر CD8 الذي يتعرّف عليه الفيروس.",
        "cout": 0.5,
        "explication": "خطأ علمي: VIH يستهدف LT4 لأنّ gp120 يرتبط بمؤشر CD4 (وليس LT8/CD8) (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "يؤدي تناقص LT4 إلى انخفاض إفراز IL-2 الضروري لتنشيط LB وLT8.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "غياب IL-2 لا يؤثّر في إنتاج الأجسام المضادة لأنّ LB تتنشّط وحدها.",
        "cout": 0.5,
        "explication": "خطأ علمي: بدون IL-2 من LT4 تفشل LB في التكاثر والتمايز إلى بلازمية مفرزة للأجسام المضادة (−0.50 ن)"
      }
    ],
    "notesProposees": [
      0.5,
      1,
      1.5,
      2
    ]
  }
}
,
{
  "id": "u4-reponse-secondaire-memoire",
  "uniteId": "u4",
  "unitId": "u4",
  "engine": "poches",
  "titre": "مقارنة الاستجابة المناعية الأولية والثانوية",
  "duree": "≈ 2 د",
  "ideeBac": "الثانوية أسرع وأقوى لقلة التأخير وكثرة LBm المتمايزة.",
  "defi": {
    "id": "u4-reponse-secondaire-memoire",
      "sanad": "يستجيب الجهاز المناعي عند التماس الأول مع مستضد بإنتاج أجسام مضادة نوعية، ثمّ تتغيّر خصائص الاستجابة في التماس الثاني.",
    "uniteLabel": "الوحدة 4 · دور البروتينات في الدفاع عن الذات",
    "unitId": "u4",
    "consigneJetons": [
      "باستغلال",
      "معطيات",
      "الوثيقة",
      "(1)",
      "ومكتسباتك،",
      "قارن",
      "بين",
      "الاستجابة",
      "المناعية",
      "الأولية",
      "والثانوية",
      "ضدّ",
      "نفس",
      "المستضد،",
      "ثمّ",
      "فسّر",
      "سرعة",
      "وقوّة",
      "الاستجابة",
      "الثانوية."
    ],
    "requiredTokens": [
      "باستغلال معطيات الوثيقة (1) ومكتسباتك،",
      "قارن بين الاستجابة المناعية الأولية والثانوية ضدّ نفس المستضد،",
      "فسّر سرعة وقوّة الاستجابة الثانوية."
    ],
    "optionalContextTokens": [],
    "blocs": [
      {
        "id": "b1",
        "label": "مقارنة رقمية للتأخير والسعة بين الاستجابتين",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "مقارنة نوعية: أولية بطيئة/ضعيفة مقابل ثانوية سريعة/قوية",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "تفسير السرعة والقوّة بوجود LBm الجاهزة",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال معطيات الوثيقة (1)…",
        "correct": true
      },
      {
        "texte": "شرحٌ مباشر من الدرس دون استغلال الوثيقة المطلوبة في التعليمة!",
        "correct": false,
        "feedback": "بدأتَ بالشرح العام بدل المطلوب حرفيًا في التعليمة!"
      }
    ],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "strict": {
      "requiredGroups": [
        {
          "id": "exploiter",
          "labelAr": "الفعل الإجرائي «باستغلال»",
          "planStepAr": "مقارنة رقمية للتأخير والسعة بين الاستجابتين",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "comparer",
          "labelAr": "الفعل الإجرائي «قارن»",
          "planStepAr": "مقارنة نوعية: أولية مقابل ثانوية",
          "tokenIds": [
            "قارن"
          ]
        },
        {
          "id": "expliquer",
          "labelAr": "الفعل الإجرائي «فسّر»",
          "planStepAr": "تفسير السرعة والقوّة بوجود LBm الجاهزة",
          "tokenIds": [
            "فسّر"
          ]
        }
      ],
      "toleratedTokenIds": [
        "معطيات",
        "الوثيقة",
        "(1)",
        "ومكتسباتك،",
        "ثمّ",
        "بين"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "باستغلال معطيات الوثيقة (1) ومكتسباتك،",
        "type": "trigger",
        "plan": "مقارنة رقمية للتأخير والسعة بين الاستجابتين"
      },
      {
        "id": "s2",
        "texte": " يظهر التأخير أقصر والسعة أكبر في التماس الثاني، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "قارن بين الاستجابة المناعية الأولية والثانوية ضدّ نفس المستضد،",
        "type": "trigger",
        "plan": "مقارنة نوعية: أولية مقابل ثانوية"
      },
      {
        "id": "s4",
        "texte": " فالأولية بطيئة ضعيفة والثانوية سريعة قوية، ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "فسّر سرعة وقوّة الاستجابة الثانوية.",
        "type": "trigger",
        "plan": "تفسير السرعة والقوّة بوجود LBm الجاهزة"
      }
    ],
    "copiePiegee": "تُفسَّر الاستجابة الثانوية السريعة والقوية بوجود خلايا LBm ذاكرة تتكاثر بسرعة عند التماس الثاني مع المستضد.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — فسّر دور LBm دون مقارنة أرقام التأخير والسعة بين الاستجابتين",
        "correct": true,
        "feedback": "أغفل المقارنة الرقمية المطلوبة في «قارن»."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة فهو فسّر سرعة الاستجابة الثانوية بوجود خلايا LBm الجاهزة",
        "correct": false,
        "feedback": "التفسير موجود لكن غابت المقارنة الكمية للتأخير والسعة."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ الاستجابة الثانوية تنتج دائمًا الأجسام المضادة نفسها",
        "correct": false,
        "feedback": "ادعاء عامّ بلا مقارنة ولا استغلال لمعطيات الوثيقة."
      }
    ],
    "feedbackPiege": "ذكرتَ دور LBm دون مقارنة رقمية للتأخير والسعة كما طلبت التعليمة."
  }
},
{
  "id": "u4-ltc-specificite-double",
  "uniteId": "u4",
  "unitId": "u4",
  "engine": "squelette",
  "titre": "تخصّص LTc في تحلّل الخلايا المستهدفة",
  "duree": "≈ 2 د",
  "ideeBac": "نسبة التحلّل المرتفعة مع نفس الفيروس فقط تثبت التخصص النوعي المزدوج لـ LTc.",
  "defi": {
    "id": "u4-ltc-specificite-double",
      "sanad": "تعمل الخلايا اللمفاوية التائية السامة (LTc) على التعرّف المزدوج على الخلايا المصابة قبل إقصائها. لاختبار نوعية هذا التعرّف، قورنت نسبة تحلّل خلايا مستهدفة مختلفة بوجود LTc موجّهة ضدّ الفيروس A.",
    "uniteLabel": "الوحدة 4 · دور البروتينات في الدفاع عن الذات",
    "unitId": "u4",
    "consigne": "قارن نسبة تحلّل الخلايا المستهدفة بوجود LTc ضدّ الفيروس A في الحالتين.",
    "type": "barres",
    "courbe": [],
    "points": [],
    "ruptureAttendueId": "p-temoin",
    "tendanceAttendue": "baisse",
    "valeurDepartAttendue": "92",
    "valeurArriveeAttendue": "4",
    "uniteAttendue": "%",
    "choixValeurs": [
      "92",
      "4",
      "50",
      "0"
    ],
    "choixUnites": [
      "%",
      "و.إ"
    ],
    "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
    "sujetLabel": "نسبة تحلّل الخلايا المستهدفة (%)",
    "domaines": [
      {
        "id": "temoin",
        "label": "خلايا مصابة بفيروس A + LTc ضدّ A (شاهد)",
        "labelCourt": "فيروس A (92)",
        "tendanceAttendue": "stable",
        "valeurAttendue": "92",
        "valeurDepartAttendue": "92",
        "valeurArriveeAttendue": "92"
      },
      {
        "id": "autre",
        "label": "خلايا مصابة بفيروس B + LTc ضدّ A",
        "labelCourt": "فيروس B (4)",
        "tendanceAttendue": "baisse",
        "valeurAttendue": "4",
        "valeurDepartAttendue": "92",
        "valeurArriveeAttendue": "4"
      }
    ],
    "axeXLabel": "الحالة",
    "axeYLabel": "نسبة تحلّل الخلايا المستهدفة (%)",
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
        "val": 92,
        "etiquette": "92"
      },
      {
        "x": 82,
        "val": 4,
        "etiquette": "4"
      }
    ],
    "etiquettesX": [
      {
        "x": 18,
        "label": "خلايا + فيروس A"
      },
      {
        "x": 82,
        "label": "خلايا + فيروس B"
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
        "texte": "تُحلِّل LTc الخلايا المصابة بالفيروس الموافق فقط فتُظهر تخصصًا نوعيًا مزدوجًا.",
        "correct": true,
        "feedback": "استنتاج صحيح يضيف معنى التخصص النوعي."
      },
      {
        "texte": "نستنتج أنّ نسبة التحلّل تنخفض من 92% إلى 4% عند تغيير الفيروس المستهدف.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ LTc تفرز أجسامًا مضادة تمنع الفيروس B من دخول الخلايا المستهدفة.",
        "correct": false,
        "feedback": "آلية خاطئة (الأجسام المضادة ليست من LTc) وتفسير خارج «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u4-anticorps-secondaire-tetanos",
  "uniteId": "u4",
  "unitId": "u4",
  "engine": "squelette",
  "titre": "الأجسام المضادة بعد التماس الثاني بالتوكسين",
  "duree": "≈ 2 د",
  "ideeBac": "الاستجابة الثانوية سريعة وعالية السعة مقارنة بالأولية.",
  "defi": {
    "id": "u4-anticorps-secondaire-tetanos",
      "sanad": "تحتفظ العضوية بذاكرة مناعية عقب التعرّف الأول على مولّد الضد، مما يؤثّر على سرعة الاستجابة اللاحقة. لتوضيح هذه الخاصية، تتبّعت كمية الأجسام المضادة ضدّ التوكسين الكزازي بعد التماس الثاني.",
    "uniteLabel": "الوحدة 4 · دور البروتينات في الدفاع عن الذات",
    "unitId": "u4",
    "consigne": "حلّل تغيّر كمية الأجسام المضادة ضدّ التوكسين الكزازي بعد التماس الثاني.",
    "type": "courbe",
    "courbe": [
      {
        "x": 4,
        "y": 10
      },
      {
        "x": 50,
        "y": 100
      },
      {
        "x": 94,
        "y": 180
      }
    ],
    "points": [
      {
        "id": "p0",
        "x": 4,
        "y": 10,
        "label": "0 يوم"
      },
      {
        "id": "p1",
        "x": 50,
        "y": 100,
        "label": "7 أيام"
      },
      {
        "id": "p2",
        "x": 94,
        "y": 180,
        "label": "14 يوم"
      }
    ],
    "ruptureAttendueId": "p1",
    "tendanceAttendue": "hausse",
    "valeurDepartAttendue": "10",
    "valeurArriveeAttendue": "180",
    "uniteAttendue": "و.إ",
    "choixValeurs": [
      "10",
      "100",
      "180",
      "0"
    ],
    "choixUnites": [
      "و.إ",
      "%"
    ],
    "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
    "sujetLabel": "كمية الأجسام المضادة (و.إ)",
    "domaines": [
      {
        "id": "avant",
        "label": "من 0 إلى 7 أيام",
        "labelCourt": "0–7 أيام",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "100",
        "valeurDepartAttendue": "10",
        "valeurArriveeAttendue": "100"
      },
      {
        "id": "apres",
        "label": "من 7 إلى 14 يومًا",
        "labelCourt": "7–14 يومًا",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "180",
        "valeurDepartAttendue": "100",
        "valeurArriveeAttendue": "180"
      }
    ],
    "axeXLabel": "الزمن (يوم)",
    "axeYLabel": "كمية الأجسام المضادة (و.إ)",
    "yMin": 0,
    "yMax": 200,
    "graduationsY": [
      0,
      50,
      100,
      150,
      200
    ],
    "courbeValeurs": [
      {
        "x": 4,
        "val": 10,
        "etiquette": "10"
      },
      {
        "x": 50,
        "val": 100,
        "etiquette": "100"
      },
      {
        "x": 94,
        "val": 180,
        "etiquette": "180"
      }
    ],
    "etiquettesX": [
      {
        "x": 4,
        "label": "0 يوم"
      },
      {
        "x": 50,
        "label": "7 أيام"
      },
      {
        "x": 94,
        "label": "14 يوم"
      }
    ],
    "conclusions": [
      {
        "texte": "بعد التماس الثاني ترتفع الأجسام المضادة بسرعة وبسعة كبيرة ضدّ التوكسين.",
        "correct": true,
        "feedback": "استنتاج صحيح يصف سرعة وقوّة الاستجابة الثانوية."
      },
      {
        "texte": "نستنتج أنّ كمية الأجسام المضادة ترتفع من 10 إلى 180 و.إ خلال 14 يومًا.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ البلعميات تفرز الأجسام المضادة مباشرةً بعد التماس الثاني للمستضد.",
        "correct": false,
        "feedback": "آلية خاطئة (البلعميات لا تفرز الأجسام المضادة) خارج «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u4-marbrook-cooperation",
  "uniteId": "u4",
  "unitId": "u4",
  "engine": "stylo",
  "titre": "التعاون المناعي في غرفتي ماربروك",
  "duree": "≈ 3 د",
  "ideeBac": "IL-2 المفرز من LT4 ينفذ عبر الغشاء فيحفّز LB على إنتاج الأجسام المضادة.",
  "defi": {
    "id": "u4-marbrook-cooperation",
    "uniteLabel": "الوحدة 4 · دور البروتينات في الدفاع عن الذات",
    "unitId": "u4",
    "probleme": "كيف تتعاون LT4 وLB لإنتاج الأجسام المضادة رغم فصلهما بغشاء نفوذ؟",
    "docA": "غرفتا ماربروك (غشاء نفوذ للجزيئات فقط): LB + LT4 ← إنتاج أجسام مضادة كبير | LB وحدها ← إنتاج شبه معدوم.",
    "docB": "تفرز LT4 المنشَّطة مبلّغًا كيميائيًا هو IL-2 يعبر الغشاء فيحفّز تكاثر LB وتمايزها إلى بلازمية.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): نتائج غرفتي ماربروك (غشاء نفوذ للجزيئات فقط)",
      "colonnes": ["الشرط التجريبي", "إنتاج الأجسام المضادّة"],
      "lignes": [
        { "enteteAr": "LB وحدها", "cellules": ["غياب LT4", "شبه معدوم"] },
        { "enteteAr": "LB + LT4", "cellules": ["فصل بغشاء نفوذ", "إنتاج كبير"], "accent": "alerte" }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "إنتاج الأجسام المضادة يتطلّب وجود LT4 مع LB ولو فُصلتا بغشاء نفوذ للجزيئات",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "LT4 تفرز IL-2 الذي يعبر الغشاء فيحفّز تكاثر LB وتمايزها",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "هوية المبلّغ IL-2 وآليته تظهران في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "LB وحدها قادرة على إنتاج أجسام مضادة كبيرة دون أيّ تعاون خلوي",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الشرط LB وحدها أعطى إنتاجًا شبه معدوم."
          }
        ]
      },
      {
        "question": "ما دور IL-2 الموضّح في الشكل (ب)؟",
        "choix": [
          {
            "texte": "IL-2 المفرز من LT4 يعبر الغشاء ويحفّز تكاثر LB وتمايزها إلى بلازمية مفرزة",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن تُنتَج الأجسام المضادة بكثرة في غرفتي ماربروك",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (دور IL-2 العابر للغشاء)!"
          },
          {
            "texte": "يرتبط IL-2 بمستقبلات LT8 فيحفّزها على قتل الخلايا المصابة",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "الهدف الموثّق هو LB لا LT8 (مسار خلطي مختلف)."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "LT4 مفرزة IL-2 ← عبور IL-2 الغشاء النفوذ ← تحفيز تكاثر وتمايز LB ← أجسام مضادة كثيرة",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن وجود LT4 مع LB ضروري لإنتاج الأجسام المضادة في التجربة.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون آلية IL-2 العابرة للغشاء."
          },
          {
            "texte": "عبرت LB الغشاء فتماست مباشرةً مع LT4 وأنتجت الأجسام المضادة وحدها.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الغشاء نفوذ للجزيئات فقط ولا يسمح بمرور الخلايا."
          }
        ]
      }
    ]
  }
},
{
  "id": "u4-anti-pd1-cancer",
  "uniteId": "u4",
  "unitId": "u4",
  "engine": "stylo",
  "titre": "العلاج المناعي للسرطان بحجب PD-1",
  "duree": "≈ 3 د",
  "ideeBac": "حجب PD-1 يرفع كبح LTc فيستعاد إفراز البرفورين وتراجع الورم.",
  "defi": {
    "id": "u4-anti-pd1-cancer",
    "uniteLabel": "الوحدة 4 · دور البروتينات في الدفاع عن الذات",
    "unitId": "u4",
    "probleme": "كيف يُعيد حجب PD-1 نشاط LTc ضدّ الخلايا السرطانية؟",
    "docA": "فئران حاملة ورم: شاهد ← نموّ الورم مستمرّ | حقن أجسام مضادة ضدّ PD-1 ← تراجع واضح لحجم الورم.",
    "docB": "ترتبط بروتينات PD-L1 على الخلية السرطانية بـ PD-1 على LTc فتكبح نشاطها؛ حجب PD-1 يمنع هذا الارتباط.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): تطوّر حجم الورم عند الفئران حسب المعالجة",
      "colonnes": ["المعالجة", "تطوّر الورم"],
      "lignes": [
        { "enteteAr": "فئران شاهدة", "cellules": ["دون حقن", "نموّ الورم مستمرّ"] },
        { "enteteAr": "فئران معالجة", "cellules": ["حقن مضادّ PD-1", "تراجع واضح لحجم الورم"], "accent": "alerte" }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "حقن الأجسام المضادة ضدّ PD-1 يوقِف نموّ الورم ويُرجعه مقارنةً بالشاهد",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "حجب PD-1 يمنع ارتباط PD-L1 فيعيد إفراز البرفورين من LTc",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "آلية PD-L1/PD-1 والبرفورين تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "الأجسام المضادة ضدّ PD-1 تُحلّل الخلايا السرطانية مباشرةً",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الشكل (أ) لا يُظهر آلية قتل مباشرة بل تراجع الورم."
          }
        ]
      },
      {
        "question": "ما الآلية الجزيئية المباشرة الموضّحة في (ب)؟",
        "choix": [
          {
            "texte": "حجب PD-1 يزيل كبح LTc الناتج عن ارتباط PD-L1 فيُستعاد نشاطها السميّ",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن يتراجع حجم الورم عند الفئران المعالجة بالأجسام المضادة",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (رفع الكبح عن LTc)!"
          },
          {
            "texte": "تمنع الأجسام المضادة ارتباط LB بالمستضد السرطاني على سطح الورم",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "الهدف الموثّق هو LTc/PD-1 لا LB."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "حجب PD-1 ← رفع كبح LTc ← استعادة إفراز البرفورين وتحلّل الخلايا السرطانية ← تراجع الورم",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن الأجسام المضادة ضدّ PD-1 تجعل حجم الورم يتراجع عند الفئران.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون آلية رفع الكبح والبرفورين."
          },
          {
            "texte": "تكبح الأجسام المضادة LTc أكثر فتتوقّف عن إفراز البرفورين ويتراجع الورم.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! العلاج يرفع الكبح ولا يزيده."
          }
        ]
      }
    ]
  }
},
{
  "id": "u4-correcteur-tolerance-greffe",
  "uniteId": "u4",
  "unitId": "u4",
  "engine": "texte_schema",
  "titre": "عين المصحّح: انتقاء LT في التيموس ورفض الطعوم",
  "duree": "≈ 3 د",
  "ideeBac": "الانتقاء السالب يُزيل LT الذاتية والرفض الخلوي تقوده LTc.",
  "defi": {
    "id": "u4-correcteur-tolerance-greffe",
    "uniteLabel": "الوحدة 4 · دور البروتينات في الدفاع عن الذات",
    "unitId": "u4",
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
        "texte": "تكتسب اللمفاويات LT نضجها في الغدة التيموسية حيث تخضع لانتقاء مناعي.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "تبقى LT الناضجة التي تتعرّف على ببتيدات الذات وتدمّر خلايا الجسم العادية.",
        "cout": 0.5,
        "explication": "خطأ علمي: الانتقاء السالب يُقصي LT الذاتية التفاعلية؛ الناضجة لا تهاجم الذات (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "عند زرع طعم غريب تُقدَّم محدداته إلى LT فتُنشَّط استجابة مناعية نوعية.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "يحدث رفض الطعم أساسًا بالأجسام المضادة وحدها دون تدخل اللمفاويات LTc.",
        "cout": 0.5,
        "explication": "خطأ علمي: رفض الطعم خلوي أساسًا تقوده LTc (سمّية خلوية) مع مساهمة خلطية ثانوية (−0.50 ن)"
      }
    ]
  }
}
];
