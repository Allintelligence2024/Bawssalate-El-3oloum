import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U1: BanqueDefi[] = [
  {
    "id": "u1-stop-mutation",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "stylo",
    "titre": "طفرة رامزة التوقّف المبكّرة",
    "duree": "≈ 2 د",
    "ideeBac": "ARNm طبيعي الطول + بروتين قصير = طفرة رامزة توقّف مبكّرة (توقّف الترجمة لا الاستنساخ).",
    "defi": {
      "id": "u1-stop-mutation",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "probleme": "كيف تسبّب طفرة نقطية إنتاج بروتين قصير غير وظيفي رغم سلامة طول الـ ARNm؟",
      "docA": "شخص سليم: طول ARNm = 100% · طول البروتين = 100% (وظيفي) | شخص مريض: طول ARNm = 100% · طول البروتين = 35% (غير وظيفي).",
      "docB": "مقارنة تتابع السلسلة الناسخة للـ ADN تُظهر استبدال نيكليوتيدة واحدة تحوّل الرامزة الموافقة في ARNm إلى رامزة التوقّف UAA في الثلث الأول من الخيط.",
      "visuel": {
        "kind": "barres",
        "titreAr": "الوثيقة (أ): مقارنة طول ARNm وطول البروتين (سليم مقابل مريض)",
        "uniteAr": "%",
        "maxY": 100,
        "legende": [
          { "labelAr": "طول ARNm", "couleur": "bleu" },
          { "labelAr": "طول البروتين", "couleur": "ambre" }
        ],
        "groupes": [
          {
            "labelAr": "شخص سليم (وظيفي)",
            "barres": [
              { "labelAr": "ARNm", "valeur": 100, "valeurAffichee": "100%", "couleur": "bleu" },
              { "labelAr": "البروتين", "valeur": 100, "valeurAffichee": "100%", "couleur": "ambre" }
            ]
          },
          {
            "labelAr": "شخص مريض (غير وظيفي)",
            "barres": [
              { "labelAr": "ARNm", "valeur": 100, "valeurAffichee": "100%", "couleur": "bleu" },
              { "labelAr": "البروتين", "valeur": 35, "valeurAffichee": "35%", "couleur": "ambre" }
            ]
          }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "عند الشخص المريض، الاستنساخ سليم لكنّ الترجمة تتوقّف مبكّرًا فتنتج بروتينًا قصيرًا",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "الطفرة حوّلت إحدى رامزات ARNm إلى رامزة التوقّف UAA",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "رامزة UAA تظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "الطفرة منعت نشاط إنزيم ARN بوليميراز فتوقّف الاستنساخ",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! طول ARNm بقي 100%."
            }
          ]
        },
        {
          "question": "ما النتيجة الجزيئية المباشرة لظهور رامزة التوقّف UAA؟",
          "choix": [
            {
              "texte": "مصادفة الريبوزوم لرامزة التوقّف UAA مبكّرًا توقف استطالة السلسلة الببتيدية وتفكّك الريبوزوم",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يظهر المرض مباشرةً بعد تغيّر المورّثة في ADN دون ذكر آلية الترجمة",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق الحلقة الجزيئية (توقّف الاستطالة عند UAA = 0.75 ن)!"
            },
            {
              "texte": "يربط إنزيم التنشيط حمضًا أمينيًا خاطئًا بالرامزة UAA فيتعطّل تركيب البروتين",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "رامزات التوقّف لا توافق أيّ حمض أميني ولا أيّ ARNt."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "استبدال قاعدة في ADN أنشأ رامزة توقّف UAA على ARNm طبيعي الطول ← توقّفت الترجمة مبكّرًا فنتج بروتين قصير فاقد الوظيفة.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن طول البروتين الناتج يساوي 35% فقط عند الشخص المريض مقارنة بالبروتين العادي الوظيفي.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا تكرار لنتيجة الشكل (أ) دون آلية رامزة التوقّف UAA."
            },
            {
              "texte": "توقّف الاستنساخ عند رامزة UAA في ADN يمنع تشكّل جزيئة ARNm كاملة في نواة الخلية المريضة.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! طول ARNm بقي 100% والتوقّف حدث في الترجمة لا الاستنساخ."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u1-uridine-radioactive",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "squelette",
    "titre": "دمج اليوريدين المشعّ في النواة",
    "duree": "≈ 2 د",
    "ideeBac": "هجرة الإشعاع من النواة إلى الهيولى تثبت أنّ ARNm وسيط ينقل المعلومة الوراثية.",
    "defi": {
      "id": "u1-uridine-radioactive",
      "sanad": "يتطلّب تركيب البروتين انتقال المعلومة الوراثية من النواة نحو الهيولى عبر وسيط نوعي هو ARNm. لتعقّب هذا المسار، حُضِنت خلايا في وسط يحتوي يوريدين مشعًا ثمّ قيس الإشعاع في النواة.",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "consigne": "حلّل تطوّر كمية الإشعاع في النواة بدلالة الزمن.",
      "type": "courbe",
      "courbe": [
        {
          "x": 0,
          "y": 90
        },
        {
          "x": 30,
          "y": 10
        },
        {
          "x": 70,
          "y": 10
        },
        {
          "x": 100,
          "y": 80
        }
      ],
      "points": [
        {
          "id": "p0",
          "x": 0,
          "y": 90,
          "label": "0 د"
        },
        {
          "id": "p15",
          "x": 30,
          "y": 10,
          "label": "15 د",
          "estRupture": true
        },
        {
          "id": "p45",
          "x": 100,
          "y": 80,
          "label": "45 د"
        }
      ],
      "ruptureAttendueId": "p15",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "90",
      "valeurArriveeAttendue": "10",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "90",
        "10",
        "0",
        "100"
      ],
      "choixUnites": [
        "و.إ",
        "%",
        "µmol"
      ],
      "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
      "sujetLabel": "كمية الإشعاع في النواة",
      "domaines": [
        {
          "id": "avant",
          "label": "من 0 إلى 15 د (وسط به يوريدين مشعّ)",
          "labelCourt": "من 0 إلى 15 د",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "90",
          "valeurDepartAttendue": "0",
          "valeurArriveeAttendue": "90"
        },
        {
          "id": "apres",
          "label": "من 15 إلى 45 د (وسط عادي)",
          "labelCourt": "من 15 إلى 45 د",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "10",
          "valeurDepartAttendue": "90",
          "valeurArriveeAttendue": "10"
        }
      ],
      "axeXLabel": "الزمن (د)",
      "axeYLabel": "كمية الإشعاع في النواة (و.إ)",
      "courbeValeurs": [
        {
          "x": 4,
          "val": 0,
          "etiquette": "0"
        },
        {
          "x": 30,
          "val": 90,
          "etiquette": "90"
        },
        {
          "x": 94,
          "val": 10,
          "etiquette": "10"
        }
      ],
      "yMin": 0,
      "yMax": 100,
      "graduationsY": [
        0,
        25,
        50,
        75,
        100
      ],
      "etiquettesX": [
        {
          "x": 4,
          "label": "0"
        },
        {
          "x": 30,
          "label": "15 د"
        },
        {
          "x": 94,
          "label": "45 د"
        }
      ],
      "conclusions": [
        {
          "texte": "يتشكّل الـ ARNm في النواة ثمّ ينتقل منها نحو الهيولى.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ الإشعاع انخفض في النواة من 90 إلى 10 و.إ.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ ARN بوليميراز يربط النيكليوتيدات الريبية بتكامل مع السلسلة الناسخة.",
          "correct": false,
          "feedback": "آلية الاستنساخ تفسير خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u1-hybridation-adn-arnm",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "poches",
    "titre": "التهجين الجزيئي والحلقات غير المهجّنة",
    "duree": "≈ 2 د",
    "ideeBac": "حلقات التهجين = مقاطع ADN غائبة من ARNm الناضج ← مورّثة مجزّأة.",
    "defi": {
      "id": "u1-hybridation-adn-arnm",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "unitId": "u1",
      "consigneJetons": [
        "باستغلال",
        "نتائج",
        "التهجين",
        "الجزيئي",
        "بين",
        "ADN",
        "وARNm",
        "الناضج،",
        "فسّر",
        "ظهور",
        "الحلقات",
        "غير",
        "المهجّنة",
        "ثمّ",
        "استنتج",
        "بنية",
        "المورّثة",
        "عند",
        "حقيقيات",
        "النوى."
      ],
      "requiredTokens": [
        "باستغلال نتائج التهجين الجزيئي بين ADN وARNm الناضج،",
        "فسّر ظهور الحلقات غير المهجّنة",
        "استنتج بنية المورّثة عند حقيقيات النوى."
      ],
      "optionalContextTokens": [],
      "blocs": [
        {
          "id": "b1",
          "label": "استغلال حلقات التهجين من الوثيقة + استنتاج جزئي",
          "obligatoire": true
        },
        {
          "id": "b2",
          "label": "تفسير الحلقات: مقاطع من ADN لا تقابلها قواعد في ARNm",
          "obligatoire": true
        },
        {
          "id": "b3",
          "label": "استنتاج: المورّثة مجزّأة عند حقيقيات النوى",
          "obligatoire": true
        }
      ],
      "amorces": [
        {
          "texte": "باستغلال نتائج التهجين الجزيئي بين…",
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
            "planStepAr": "استغلال حلقات التهجين من الوثيقة + استنتاج جزئي",
            "tokenIds": [
              "باستغلال"
            ]
          },
          {
            "id": "expliquer",
            "labelAr": "الفعل الإجرائي «فسّر»",
            "planStepAr": "تفسير الحلقات: مقاطع من ADN لا تقابلها قواعد في ARNm",
            "tokenIds": [
              "فسّر"
            ]
          },
          {
            "id": "conclure",
            "labelAr": "الفعل الإجرائي «استنتج»",
            "planStepAr": "استنتاج: المورّثة مجزّأة عند حقيقيات النوى",
            "tokenIds": [
              "استنتج"
            ]
          }
        ],
        "toleratedTokenIds": [
          "نتائج",
          "ثمّ"
        ]
      },
      "segments": [
        {
          "id": "s1",
          "texte": "باستغلال نتائج التهجين الجزيئي بين ADN وARNm الناضج،",
          "type": "trigger",
          "plan": "استغلال حلقات التهجين من الوثيقة + استنتاج جزئي"
        },
        {
          "id": "s2",
          "texte": "فسّر ظهور الحلقات غير المهجّنة",
          "type": "trigger",
          "plan": "تفسير الحلقات: مقاطع من ADN لا تقابلها قواعد في ARNm"
        },
        {
          "id": "s3",
          "texte": " ثمّ ",
          "type": "plain"
        },
        {
          "id": "s4",
          "texte": "استنتج بنية المورّثة عند حقيقيات النوى.",
          "type": "trigger",
          "plan": "استنتاج: المورّثة مجزّأة عند حقيقيات النوى"
        }
      ],
      "copiePiegee": "تحوي مورّثة حقيقيات النوى مقاطع إنترونات تُحذف أثناء نضج الـ ARNm فلا تظهر في الرسالة الناضجة.",
      "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
      "choixPiege": [
        {
          "id": "c1",
          "texte": "لا يأخذ العلامة الكاملة — وصف الإنترونات دون استغلال الحلقات واستنتاج التجزئة",
          "correct": true
        },
        {
          "id": "c2",
          "texte": "نعم يأخذ العلامة كاملة لأنّه فسّر الحلقات بأنّها مناطق من الـ ADN لا تقابل قواعد في الـ ARNm",
          "correct": false,
          "feedback": "فسّر الحلقات لكنّه لم يستنتج بنية المورّثة المجزّأة."
        },
        {
          "id": "c3",
          "texte": "يخسر النقطة فقط لأنّه لم يرسم مخطط التهجين الجزيئي بين شريطي الـ ADN والـ ARNm الناضج",
          "correct": false,
          "feedback": "لا رسم مطلوبًا؛ الخسارة في غياب الاستنتاج من الحلقات."
        }
      ],
      "feedbackPiege": "ذكرتَ الإنترونات دون استغلال حلقات التهجين ودون استنتاج «مورّثة مجزّأة» كما طلبت التعليمة."
    }
  },
  {
    "id": "u1-ricine-incorporation",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "squelette",
    "titre": "الريسين ودمج الأحماض الأمينية المشعّة",
    "duree": "≈ 2 د",
    "ideeBac": "انخفاض الدمج المشعّ = توقّف تركيب البروتينات الجديدة عند إضافة الريسين.",
    "defi": {
      "id": "u1-ricine-incorporation",
      "sanad": "الريسين مادة سامّة تستخلص من نبات الخروع وتؤثّر على مراحل التعبير المورثي في الخلايا حقيقية النواة. لتحديد تأثيرها على الترجمة، قيس دمج الأحماض الأمينية المشعّة في غيابها وفي وجودها.",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "unitId": "u1",
      "consigne": "قارن كمية الأحماض الأمينية المشعّة المدمجة بين الشاهد ومع الريسين.",
      "type": "barres",
      "courbe": [],
      "points": [],
      "ruptureAttendueId": "p-temoin",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "100",
      "valeurArriveeAttendue": "8",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "100",
        "8",
        "50",
        "0"
      ],
      "choixUnites": [
        "و.إ",
        "%",
        "mV"
      ],
      "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
      "sujetLabel": "كمية الأحماض الأمينية المدمجة (و.إ)",
      "domaines": [
        {
          "id": "temoin",
          "label": "شاهد بدون ريسين",
          "labelCourt": "شاهد (100)",
          "tendanceAttendue": "stable",
          "valeurAttendue": "100",
          "valeurDepartAttendue": "100",
          "valeurArriveeAttendue": "100"
        },
        {
          "id": "ricine",
          "label": "مع الريسين",
          "labelCourt": "مع الريسين (8)",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "8",
          "valeurDepartAttendue": "100",
          "valeurArriveeAttendue": "8"
        }
      ],
      "axeXLabel": "الحالة",
      "axeYLabel": "كمية الأحماض الأمينية المدمجة (و.إ)",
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
          "val": 8,
          "etiquette": "8"
        }
      ],
      "etiquettesX": [
        {
          "x": 18,
          "label": "شاهد"
        },
        {
          "x": 82,
          "label": "مع الريسين"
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
          "texte": "الريسين يثبّط دمج الأحماض الأمينية المشعّة في البروتينات الحديثة التركيب.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ كمية الأحماض الأمينية المدمجة تنخفض من 100 إلى 8 و.إ.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ الريسين يرتبط بالسيتوبلازم فيمنع اتصال الريبوزوم بالـ ARNm تمامًا.",
          "correct": false,
          "feedback": "آلية الارتباط تفسير خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u1-polysome-proteine",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "squelette",
    "titre": "البوليزوم وكمية البروتين المصنّع بدلالة الزمن",
    "duree": "≈ 2 د",
    "ideeBac": "ازدياد البوليزوم يوازي ازدياد البروتين المصنّع مع الزمن في هيولى الخلية.",
    "defi": {
      "id": "u1-polysome-proteine",
      "sanad": "ترتبط عدّة ريبوزومات بخيط ARNm واحد لتشكيل متعدّد الريبوزوم (البوليزوم) الذي يسمح بإنتاج عدّة نسخ من البروتين في وقت واحد. دُرست العلاقة بين نسبته وكمية البروتين المصنّع عبر الزمن.",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "unitId": "u1",
      "consigne": "حلّل تغيّر نسبة متعدّد الريبوزوم وكمية البروتين المصنّع بدلالة الزمن.",
      "type": "courbe",
      "courbe": [
        {
          "x": 4,
          "y": 10
        },
        {
          "x": 50,
          "y": 55
        },
        {
          "x": 94,
          "y": 95
        }
      ],
      "points": [
        {
          "id": "p0",
          "x": 4,
          "y": 10,
          "label": "0 د"
        },
        {
          "id": "p1",
          "x": 50,
          "y": 55,
          "label": "15 د"
        },
        {
          "id": "p2",
          "x": 94,
          "y": 95,
          "label": "30 د"
        }
      ],
      "ruptureAttendueId": "p1",
      "tendanceAttendue": "hausse",
      "valeurDepartAttendue": "10",
      "valeurArriveeAttendue": "95",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "10",
        "55",
        "95",
        "0"
      ],
      "choixUnites": [
        "و.إ",
        "%"
      ],
      "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
      "sujetLabel": "نسبة البروتين المصنّع (و.إ)",
      "domaines": [
        {
          "id": "avant",
          "label": "من 0 إلى 15 د",
          "labelCourt": "من 0 إلى 15 د",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "55",
          "valeurDepartAttendue": "10",
          "valeurArriveeAttendue": "55"
        },
        {
          "id": "apres",
          "label": "من 15 إلى 30 د",
          "labelCourt": "من 15 إلى 30 د",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "95",
          "valeurDepartAttendue": "55",
          "valeurArriveeAttendue": "95"
        }
      ],
      "axeXLabel": "الزمن (د)",
      "axeYLabel": "نسبة البروتين المصنّع (و.إ)",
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
          "x": 4,
          "val": 10,
          "etiquette": "10"
        },
        {
          "x": 50,
          "val": 55,
          "etiquette": "55"
        },
        {
          "x": 94,
          "val": 95,
          "etiquette": "95"
        }
      ],
      "etiquettesX": [
        {
          "x": 4,
          "label": "0 د"
        },
        {
          "x": 50,
          "label": "15 د"
        },
        {
          "x": 94,
          "label": "30 د"
        }
      ],
      "conclusions": [
        {
          "texte": "ازدياد البوليزوم مع الزمن يوازي تصاعد إنتاج البروتين في الهيولى.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ كمية البروتين ترتفع من 10 إلى 95 و.إ بين 0 و30 د.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ الريبوزومات تتراكم حول الـ ARNm بفعل فرط الاستنساخ في النواة.",
          "correct": false,
          "feedback": "فرط الاستنساخ تفسير خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u1-rifampicine-transcription",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "stylo",
    "titre": "الريفامبيسين وتثبيط الاستنساخ",
    "duree": "≈ 3 د",
    "ideeBac": "هبوط ARNm والبروتين معًا = تثبيط الاستنساخ عند مستوى ARN بوليميراز البكتيري.",
    "defi": {
      "id": "u1-rifampicine-transcription",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "unitId": "u1",
      "probleme": "لماذا ينخفض كلٌّ من الـ ARNm والبروتين مع الريفامبيسين عند البكتيريا؟",
      "docA": "بدون ريفامبيسين: ARNm = 100% · بروتين = 100% | مع الريفامبيسين: ARNm = 5% · بروتين = 5%.",
      "docB": "الريفامبيسين يرتبط بـ ARN بوليميراز البكتيري فيمنع بدء الاستنساخ، فلا تتكوّن نسخ ARNm جديدة.",
      "visuel": {
        "kind": "barres",
        "titreAr": "الوثيقة (أ): أثر الريفامبيسين على ARNm والبروتين عند البكتيريا",
        "uniteAr": "%",
        "maxY": 100,
        "legende": [
          { "labelAr": "ARNm", "couleur": "bleu" },
          { "labelAr": "بروتين", "couleur": "ambre" }
        ],
        "groupes": [
          {
            "labelAr": "بدون ريفامبيسين",
            "barres": [
              { "labelAr": "ARNm", "valeur": 100, "valeurAffichee": "100%", "couleur": "bleu" },
              { "labelAr": "بروتين", "valeur": 100, "valeurAffichee": "100%", "couleur": "ambre" }
            ]
          },
          {
            "labelAr": "مع الريفامبيسين",
            "barres": [
              { "labelAr": "ARNm", "valeur": 5, "valeurAffichee": "5%", "couleur": "bleu" },
              { "labelAr": "بروتين", "valeur": 5, "valeurAffichee": "5%", "couleur": "ambre" }
            ]
          }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "مع الريفامبيسين يهبط الـ ARNm والبروتين معًا إلى 5% دفعةً واحدة",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يرتبط الريفامبيسين بـ ARN بوليميراز فيمنع بدء الاستنساخ",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "الارتباط بإنزيم الاستنساخ يظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "الريفامبيسين يمنع ترجمة الـ ARNm على الريبوزومات البكتيرية",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! لو بقي الـ ARNm طبيعيًا لما هبط إلى 5%."
            }
          ]
        },
        {
          "question": "ما الآلية الجزيئية المباشرة الموضّحة في (ب)؟",
          "choix": [
            {
              "texte": "ارتباط الريفامبيسين بإنزيم الاستنساخ يمنع بدء تكوين الـ ARNm البكتيري",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يموت البكتيريا مباشرةً عند إضافة الريفامبيسين",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق الحلقة الجزيئية (منع بدء الاستنساخ)!"
            },
            {
              "texte": "يثبّط الريفامبيسين إنزيم تحرير الـ ARNm من الريبوزوم",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "الهدف الموثّق هو ARN بوليميراز لا تحرير الرسالة."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "منع بدء الاستنساخ بـ ARN بوليميراز البكتيري ← غياب ARNm جديد ← هبوط البروتين أيضًا إلى 5%",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن يهبط البروتين إلى 5% عند إضافة الريفامبيسين إلى الوسط البكتيري.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "تكرار لنتيجة (أ) دون آلية منع بدء الاستنساخ."
            },
            {
              "texte": "توقّفت الترجمة أولًا فانهار الاستنساخ تبعًا لذلك في الخلية البكتيرية.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! الانهيار بدأ من غياب الـ ARNm نفسه."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u1-correcteur-activation-traduction",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "texte_schema",
    "titre": "عين المصحّح: تنشيط الأحماض الأمينية والترجمة",
    "duree": "≈ 3 د",
    "ideeBac": "تنشيط الحمض الأميني يستهلك ATP والترجمة تتمّ على الريبوزومات الهيولية.",
    "defi": {
      "id": "u1-correcteur-activation-traduction",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "unitId": "u1",
      "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
      "type": "correcteur",
      "regleOr": "المصحّح الرسمي: خطآن منهجيان/علميان (−0.50 ن لكلّ منهما).",
      "etapes": [],
      "segmentsCopie": [
        {
          "id": "seg1",
          "texte": "لتركيب البروتين خطوات: تنشيط الحمض الأميني ثمّ الترجمة على الريبوزوم.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg2",
          "texte": "لا يستهلك ربط الحمض الأميني بالـ ARNt أيّ طاقة ATP أثناء التنشيط.",
          "cout": 0.5,
          "explication": "خطأ علمي: التنشيط يستهلك ATP (يتحوّل إلى AMP) لتكوين الرابطة بين الحمض الأميني والـ ARNt (−0.50 ن)"
        },
        {
          "id": "seg3",
          "texte": "ينقل الـ ARNt الحمض الأميني المنشّط إلى موقع الريبوزوم A حيث تُقرأ الرامزة.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg4",
          "texte": "عند حقيقيات النوى تتمّ الترجمة داخل النواة قرب المورّثة المستنسخة.",
          "cout": 0.5,
          "explication": "خطأ علمي: عند حقيقيات النوى يغادر الـ ARNm النواة وتتمّ الترجمة على ريبوزومات الهيولى (−0.50 ن)"
        },
        {
          "id": "seg5",
          "texte": "تتكرّر الاستطالة برامزة بعد رامزة حتى رامزة التوقّف ثمّ يتحرّر البروتين.",
          "cout": 0,
          "explication": "مقطع سليم."
        }
      ],
      "notesProposees": [
        0.5,
        1,
        1.5,
        2
      ]
    }
  },
  {
    "id": "u1-correcteur-maturation-arnm",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "texte_schema",
    "titre": "عين المصحّح: المورّثة المجزّأة ونضج ARNm",
    "duree": "≈ 3 د",
    "ideeBac": "النضج يحذف الإنترونات ويبقي الإكسونات؛ البكتيريا بلا إنترونات أصلًا.",
    "defi": {
      "id": "u1-correcteur-maturation-arnm",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "unitId": "u1",
      "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
      "type": "correcteur",
      "regleOr": "المصحّح الرسمي: خطآن منهجيان/علميان (−0.50 ن لكلّ منهما).",
      "etapes": [],
      "segmentsCopie": [
        {
          "id": "seg1",
          "texte": "المورّثة عند حقيقيات النوى مجزّأة إلى إكسونات وإنترونات متناوبة.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg2",
          "texte": "أثناء نضج الـ ARNm تُحذف الإكسونات وتبقى الإنترونات في الرسالة الناضجة.",
          "cout": 0.5,
          "explication": "خطأ علمي: النضج يحذف الإنترونات ويُبقي الإكسونات التي تحمل المعلومة المشفّرة (−0.50 ن)"
        },
        {
          "id": "seg3",
          "texte": "تصل الرسالة الناضجة إلى الريبوزوم حيث تتوالى قراءة الرامزات.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg4",
          "texte": "تحذف البكتيريا إنتروناتها من نسخ الـ ARNm الأولية قبل بدء الترجمة.",
          "cout": 0.5,
          "explication": "خطأ علمي: مورّثات البكتيريا متواصلة بلا إنترونات، فلا نضج عندها بهذا المعنى (−0.50 ن)"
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
];
