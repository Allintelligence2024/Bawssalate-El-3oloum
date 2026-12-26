import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U2: BanqueDefi[] = [
  {
    "id": "u2-hbs-drepanocytose",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "stylo",
    "titre": "فقر الدم المنجلي (HbS)",
    "duree": "≈ 2 د",
    "ideeBac": "تغيّر جذر حمض أميني واحد (قطبي ← كاره للماء) قد يخلق روابط جديدة تغيّر البنية والوظيفة.",
    "defi": {
      "id": "u2-hbs-drepanocytose",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "probleme": "كيف يؤدّي استبدال حمض أميني واحد في الهيموغلوبين إلى تشوّه الكريات الحمراء؟",
      "docA": "كريات حمراء عادية (HbA): قرصية مرنة وذائبة في غياب O₂ | كريات مريض (HbS): منجلية صلبة وهشّة في وسط فقير بـ O₂.",
      "docB": "في السلسلة β لـ HbS، يُستبدل الحمض القطبي المحبّ للماء Glu6 بالحمض الكاره للماء Val6، فتتشكل روابط كارهة للماء بين جزيئات HbS عند انخفاض O₂.",
      "visuel": {
        "kind": "tableau",
        "titreAr": "الوثيقة (أ): مقارنة بين الكريات العادية (HbA) وكريات المريض (HbS)",
        "colonnes": ["HbA (عادي)", "HbS (مريض)"],
        "lignes": [
          { "enteteAr": "شكل الكريات", "cellules": ["قرصية مرنة", "منجلية صلبة وهشّة"] },
          { "enteteAr": "في غياب O₂", "cellules": ["ذائبة", "غير ذائبة (صلبة)"], "accent": "alerte" }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "بروتين HbS يفقد ذوبانه في الوسط الفقير بـ O₂ فيشوّه شكل الكريات الحمراء",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "تمّ استبدال الحمض Glu6 بـ Val6 في السلسلة β",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "هذا التتابع الجزيئي يظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "الكريات المنجلية أكثر مرونة وقدرة على نقل O₂",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض مع الشكل (أ): الكريات صلبة وهشّة."
            }
          ]
        },
        {
          "question": "ما النتيجة الجزيئية المباشرة لهذا الاستبدال؟",
          "choix": [
            {
              "texte": "الروابط الكارهة للماء تؤدّي إلى تبلمر جزيئات HbS وتجمّعها في ألياف صلبة غير ذائبة",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "تتشوّه الكرية الحمراء مباشرةً ويصاب الشخص بفقر دم منجلي حاد فورًا بعد الولادة",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق تشكّل الروابط الكارهة للماء وتبلمر HbS إلى ألياف (0.75 ن)!"
            },
            {
              "texte": "تتكسّر جميع الروابط الببتيدية في السلسلة β فيتفكك البروتين بالكامل داخل الخلية",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "تغيّر حمض أميني واحد لا يكسر كلّ الروابط الببتيدية في السلسلة."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "استبدال Glu6 بـ Val6 الكاره للماء يسمح بتبلمر HbS إلى ألياف صلبة عند نقص O₂ ← فتتغيّر البنية وتأخذ الكريات شكلًا منجليًا هشًّا.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن HbS يختلف عن HbA في حمض أميني واحد فقط على مستوى السلسلة β للهيموغلوبين.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا يذكر الفرق لكنه لا يجيب عن آلية تشوّه الكريات."
            },
            {
              "texte": "الحمض Val6 محبّ للماء فيزيد من ذوبان الهيموغلوبين داخل الكرية الحمراء بسهولة.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! Val6 كاره للماء ويخفض الذوبان."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u2-electrophorese-ph",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "poches",
    "titre": "الهجرة الكهربائية وتأثير pH",
    "duree": "≈ 2 د",
    "ideeBac": "تفسير الهجرة = مقارنة pH مع pHi + معادلة تأين الوظيفة (-NH₃⁺ أو -COO⁻) + اتجاه القطب.",
    "defi": {
      "id": "u2-electrophorese-ph",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "consigneJetons": [
        "باستغلال",
        "نتائج",
        "الهجرة",
        "الكهربائية",
        "عند",
        "pH=6،",
        "حدّد",
        "شحنة",
        "الحمض",
        "الأميني",
        "(س)",
        "ذي",
        "pHi=9.7،",
        "ثمّ",
        "فسّر",
        "سلوكه",
        "في",
        "هذا",
        "الوسط",
        "المائي."
      ],
      "requiredTokens": [
        "باستغلال نتائج الهجرة الكهربائية",
        "حدّد شحنة الحمض الأميني (س)",
        "ثمّ فسّر سلوكه"
      ],
      "optionalContextTokens": [],
      "blocs": [
        {
          "id": "b1",
          "label": "تحديد اتجاه الهجرة من الوثيقة",
          "obligatoire": true
        },
        {
          "id": "b2",
          "label": "استنتاج الشحنة (+ أو −) ومقارنة pH مع pHi",
          "obligatoire": true
        },
        {
          "id": "b3",
          "label": "التفسير بتأين الوظيفة القاعدية -NH₂ إلى -NH₃⁺",
          "obligatoire": true
        },
        {
          "id": "b4",
          "label": "الإجابة العامة دون مقارنة pH بـ pHi",
          "obligatoire": false,
          "feedback": "مقارنة pH مع pHi ضرورية لتبرير الشحنة وتأين الوظيفة."
        }
      ],
      "amorces": [
        {
          "texte": "باستغلال نتائج الهجرة الكهربائية عند pH=6...",
          "correct": true
        },
        {
          "texte": "يسلك الحمض الأميني سلوك قاعدة...",
          "correct": false,
          "feedback": "بدأتَ بالتفسير دون استغلال نتائج الهجرة من الوثيقة!"
        },
        {
          "texte": "الحمض الأميني مركب أمفوتيري...",
          "correct": false,
          "feedback": "مقدّمة عامة؛ المطلوب استغلال الوثيقة ثمّ تحديد الشحنة والتفسير."
        }
      ],
      "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
      "strict": {
        "requiredGroups": [
          {
            "id": "exploiter",
            "labelAr": "الفعل الإجرائي «باستغلال»",
            "planStepAr": "تحديد اتجاه الهجرة من الوثيقة",
            "tokenIds": [
              "باستغلال"
            ]
          },
          {
            "id": "determiner",
            "labelAr": "الفعل الإجرائي «حدّد»",
            "planStepAr": "استنتاج الشحنة (+ أو −) ومقارنة pH مع pHi",
            "tokenIds": [
              "حدّد"
            ]
          },
          {
            "id": "expliquer",
            "labelAr": "الفعل الإجرائي «فسّر»",
            "planStepAr": "التفسير بتأين الوظيفة القاعدية -NH₂ إلى -NH₃⁺",
            "tokenIds": [
              "فسّر"
            ]
          }
        ],
        "toleratedTokenIds": [
          "ثمّ",
          "شحنة",
          "سلوكه"
        ]
      },
      "segments": [
        {
          "id": "s1",
          "texte": "باستغلال نتائج الهجرة الكهربائية",
          "type": "trigger",
          "plan": "تحديد اتجاه الهجرة من الوثيقة"
        },
        {
          "id": "s2",
          "texte": " عند pH=6، ",
          "type": "plain"
        },
        {
          "id": "s3",
          "texte": "حدّد شحنة الحمض الأميني (س)",
          "type": "trigger",
          "plan": "استنتاج الشحنة (+ أو −) ومقارنة pH مع pHi"
        },
        {
          "id": "s4",
          "texte": " ذي pHi=9.7، ",
          "type": "plain"
        },
        {
          "id": "s5",
          "texte": "ثمّ فسّر سلوكه",
          "type": "trigger",
          "plan": "التفسير بتأين الوظيفة القاعدية -NH₂ إلى -NH₃⁺"
        },
        {
          "id": "s6",
          "texte": " في هذا ",
          "type": "plain"
        },
        {
          "id": "s7",
          "texte": "الوسط المائي",
          "type": "distractor",
          "plan": "كلمة سياق عامة"
        },
        {
          "id": "s8",
          "texte": ".",
          "type": "plain"
        }
      ],
      "copiePiegee": "نلاحظ هجرة الحمض الأميني (س) نحو القطب السالب، إذن شحنته موجبة (+) لأنّه يسلك سلوك قاعدة في وسط حامضي.",
      "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
      "choixPiege": [
        {
          "id": "c1",
          "texte": "إجابة ناقصة — لم تقارن pH=6 بـ pHi=9.7 ولم تفسّر بتأين الوظيفة الأمينية (-NH₂ + H⁺ ← -NH₃⁺)",
          "correct": true,
          "feedback": "صحيح: الشحنة صحيحة لكنّ التعليمة طلبت تحديدًا مبرّرًا بالمقارنة وتفسيرًا بالتأين."
        },
        {
          "id": "c2",
          "texte": "تأخذ العلامة كاملة (2/2) لأنّها حدّدت القطب السالب والشحنة الموجبة",
          "correct": false,
          "feedback": "خطأ: حدّدت الشحنة لكن لم تفسّر بالتأين ولم تقارن pH بـ pHi كما طلبت التعليمة."
        },
        {
          "id": "c3",
          "texte": "خطأ علمي لأنّ الحمض الأميني الموجب يهاجر نحو القطب الموجب",
          "correct": false,
          "feedback": "خطأ: الشحنة الموجبة تهاجر نحو القطب السالب، فالعلم صحيح لكن التبرير ناقص."
        }
      ],
      "feedbackPiege": "لم تقارن pH=6 بـ pHi=9.7 ولم تفسّر بتأين الوظيفة الأمينية (-NH₂ + H⁺ ← -NH₃⁺) — التحديد بلا مقارنة وتأين = نقاط ناقصة."
    }
  },
  {
    "id": "u2-uree-mercaptoethanol",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "poches",
    "titre": "اليوريا وβ-مركابتوإيثانول وفقدان الوظيفة",
    "duree": "≈ 2 د",
    "ideeBac": "اليوريا تفكك الروابط الضعيفة وβ-مركابتوإيثانول يكسر الجسور S–S.",
    "defi": {
      "id": "u2-uree-mercaptoethanol",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "unitId": "u2",
      "consigneJetons": [
        "باستغلال",
        "معطيات",
        "الوثيقة",
        "(1)،",
        "بيّن",
        "سبب",
        "فقدان",
        "البروتين",
        "(X)",
        "لوظيفته",
        "عند",
        "معاملته",
        "باليوريا",
        "وβ-مركابتوإيثانول،",
        "ثمّ",
        "حدّد",
        "دور",
        "الجسور",
        "ثنائية",
        "الكبريت."
      ],
      "requiredTokens": [
        "باستغلال معطيات الوثيقة (1)،",
        "بيّن سبب فقدان البروتين (X) لوظيفته عند معاملته باليوريا وβ-مركابتوإيثانول،",
        "حدّد دور الجسور ثنائية الكبريت."
      ],
      "optionalContextTokens": [],
      "blocs": [
        {
          "id": "b1",
          "label": "استغلال نتائج الوثيقة (1) للشرطين معًا",
          "obligatoire": true
        },
        {
          "id": "b2",
          "label": "تفسير فقدان الوظيفة بالعاملين معًا",
          "obligatoire": true
        },
        {
          "id": "b3",
          "label": "دور الجسور S–S في تثبيت البنية",
          "obligatoire": true
        }
      ],
      "amorces": [
        {
          "texte": "باستغلال معطيات الوثيقة (1)، بيّن…",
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
            "planStepAr": "استغلال نتائج الوثيقة (1) للشرطين معًا",
            "tokenIds": [
              "باستغلال"
            ]
          },
          {
            "id": "expliquer",
            "labelAr": "الفعل الإجرائي «بيّن»",
            "planStepAr": "تفسير فقدان الوظيفة: يوريا تفكك الضعيفة وβ-مركابتوإيثانول يكسر S–S",
            "tokenIds": [
              "بيّن"
            ]
          },
          {
            "id": "determiner",
            "labelAr": "الفعل الإجرائي «حدّد»",
            "planStepAr": "دور الجسور S–S: تثبيت البنية الثالثية والوظيفة",
            "tokenIds": [
              "حدّد"
            ]
          }
        ],
        "toleratedTokenIds": [
          "معطيات",
          "الوثيقة",
          "(1)،",
          "ثمّ"
        ]
      },
      "segments": [
        {
          "id": "s1",
          "texte": "باستغلال معطيات الوثيقة (1)،",
          "type": "trigger",
          "plan": "استغلال نتائج الوثيقة (1) للشرطين معًا"
        },
        {
          "id": "s2",
          "texte": "بيّن سبب فقدان البروتين (X) لوظيفته عند معاملته باليوريا وβ-مركابتوإيثانول،",
          "type": "trigger",
          "plan": "تفسير فقدان الوظيفة: يوريا تفكك الضعيفة وβ-مركابتوإيثانول يكسر S–S"
        },
        {
          "id": "s3",
          "texte": " ثمّ ",
          "type": "plain"
        },
        {
          "id": "s4",
          "texte": "حدّد دور الجسور ثنائية الكبريت.",
          "type": "trigger",
          "plan": "دور الجسور S–S: تثبيت البنية الثالثية والوظيفة"
        }
      ],
      "copiePiegee": "تتكسر الجسور ثنائية الكبريت S–S فيفقد البروتين بنيته الفراغية الثلاثية ومن ثَمّ وظيفته الحيوية تمامًا.",
      "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
      "choixPiege": [
        {
          "id": "c1",
          "texte": "يخسر نقاطًا — عمّم على الجسور S–S دون استغلال الوثيقة ودون دور اليوريا",
          "correct": true
        },
        {
          "id": "c2",
          "texte": "يأخذ العلامة كاملة لأنّه بيّن أنّ كسر الجسور S–S يفقد البروتين بنيته ووظيفته",
          "correct": false,
          "feedback": "صحّح جزءًا وأغفل استغلال الوثيقة وأثر اليوريا في الضعيفة."
        },
        {
          "id": "c3",
          "texte": "ينال النقطة كاملة لأنّ بنية البروتين (X) تتحطّم كليًا عند أيّ معالجة كيميائية",
          "correct": false,
          "feedback": "التعميم يلغي دور كلّ عامل كما طلبته التعليمة."
        }
      ],
      "feedbackPiege": "تحدّثتَ عن الجسور S–S دون استغلال الوثيقة (1) ودون تمييز أثر اليوريا في الروابط الضعيفة."
    }
  },
  {
    "id": "u2-ribonuclease-activite",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "squelette",
    "titre": "نشاط الريبونوكلياز مع اليوريا وβ-مركابتوإيثانول",
    "duree": "≈ 2 د",
    "ideeBac": "زوال النشاط مع العاملين دليل أنّ البنية الفراغية شرط الوظيفة الإنزيمية.",
    "defi": {
      "id": "u2-ribonuclease-activite",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "unitId": "u2",
      "consigne": "قارن نسبة النشاط الوظيفي للريبونوكلياز بين الشاهد والمعالجة المشتركة.",
      "type": "barres",
      "courbe": [],
      "points": [],
      "ruptureAttendueId": "p-temoin",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "100",
      "valeurArriveeAttendue": "0",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "100",
        "0",
        "50",
        "25"
      ],
      "choixUnites": [
        "و.إ",
        "%",
        "mV"
      ],
      "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
      "sujetLabel": "نسبة النشاط الوظيفي (%)",
      "domaines": [
        {
          "id": "temoin",
          "label": "ريبونوكلياز شاهد (بدون معالجة)",
          "labelCourt": "شاهد (100)",
          "tendanceAttendue": "stable",
          "valeurAttendue": "100",
          "valeurDepartAttendue": "100",
          "valeurArriveeAttendue": "100"
        },
        {
          "id": "traite",
          "label": "ريبونوكلياز مع اليوريا وβ-مركابتوإيثانول",
          "labelCourt": "مع المعالجة (0)",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "0",
          "valeurDepartAttendue": "100",
          "valeurArriveeAttendue": "0"
        }
      ],
      "axeXLabel": "الحالة",
      "axeYLabel": "نسبة النشاط الوظيفي (%)",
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
          "val": 0,
          "etiquette": "0"
        }
      ],
      "etiquettesX": [
        {
          "x": 18,
          "label": "شاهد"
        },
        {
          "x": 82,
          "label": "يوريا + β-مركابتوإيثانول"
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
          "texte": "المعالجة المشتركة ألغت نشاط الريبونوكلياز الوظيفي تمامًا في هذا الشرط.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ نشاط الريبونوكلياز ينخفض من 100% إلى 0% بعد المعالجة.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ اليوريا وحدها تهدم كلّ الروابط الببتيدية في سلسلة الإنزيم.",
          "correct": false,
          "feedback": "هدم الببتيدية تفسير خاطئ خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u2-repliement-agent-ionique",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "squelette",
    "titre": "نسبة الانطواء السليم بدلالة تركيز مادة مخرّبة",
    "duree": "≈ 2 د",
    "ideeBac": "تكسير الروابط الشاردية بتركيز متزايد ينقص الانطواء السليم تدريجيًا.",
    "defi": {
      "id": "u2-repliement-agent-ionique",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "unitId": "u2",
      "consigne": "حلّل تغيّر نسبة الانطواء السليم لبروتين بدلالة تركيز المادة المخرّبة.",
      "type": "courbe",
      "courbe": [
        {
          "x": 4,
          "y": 100
        },
        {
          "x": 50,
          "y": 60
        },
        {
          "x": 94,
          "y": 15
        }
      ],
      "points": [
        {
          "id": "p0",
          "x": 4,
          "y": 100,
          "label": "0"
        },
        {
          "id": "p1",
          "x": 50,
          "y": 60,
          "label": "4"
        },
        {
          "id": "p2",
          "x": 94,
          "y": 15,
          "label": "8 mol/L"
        }
      ],
      "ruptureAttendueId": "p1",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "100",
      "valeurArriveeAttendue": "15",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "100",
        "60",
        "15",
        "0"
      ],
      "choixUnites": [
        "و.إ",
        "%"
      ],
      "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
      "sujetLabel": "نسبة الانطواء السليم (%)",
      "domaines": [
        {
          "id": "avant",
          "label": "من 0 إلى 4 mol/L",
          "labelCourt": "من 0 إلى 4",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "60",
          "valeurDepartAttendue": "100",
          "valeurArriveeAttendue": "60"
        },
        {
          "id": "apres",
          "label": "من 4 إلى 8 mol/L",
          "labelCourt": "من 4 إلى 8",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "15",
          "valeurDepartAttendue": "60",
          "valeurArriveeAttendue": "15"
        }
      ],
      "axeXLabel": "تركيز المادة (mol/L)",
      "axeYLabel": "نسبة الانطواء السليم (%)",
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
          "val": 100,
          "etiquette": "100"
        },
        {
          "x": 50,
          "val": 60,
          "etiquette": "60"
        },
        {
          "x": 94,
          "val": 15,
          "etiquette": "15"
        }
      ],
      "etiquettesX": [
        {
          "x": 4,
          "label": "0"
        },
        {
          "x": 50,
          "label": "4"
        },
        {
          "x": 94,
          "label": "8 mol/L"
        }
      ],
      "conclusions": [
        {
          "texte": "كلّما ارتفع تركيز المادة المخرّبة قلّت نسبة الانطواء السليم للبروتين.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ الانطواء السليم ينخفض من 100% إلى 15% عند 8 mol/L.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ المادة المخرّبة تقطع الروابط الببتيدية للسلسلة الأولية.",
          "correct": false,
          "feedback": "قطع الببتيدية تفسير خاطئ خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u2-anfinsen-ribonuclease",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "squelette",
    "titre": "تجربة أنفينسن واستعادة نشاط الريبونوكلياز",
    "duree": "≈ 2 د",
    "ideeBac": "زوال النشاط باليوريا ثمّ عودته بغسلها = البنية الأولية تحمل معلومة الانطواء.",
    "defi": {
      "id": "u2-anfinsen-ribonuclease",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "unitId": "u2",
      "consigne": "حلّل تغيّر نشاط الريبونوكلياز أثناء إضافة اليوريا ثمّ غسلها.",
      "type": "double",
      "courbe": [
        {
          "x": 4,
          "y": 100
        },
        {
          "x": 38,
          "y": 0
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
          "y": 100,
          "label": "0 د"
        },
        {
          "id": "p1",
          "x": 38,
          "y": 0,
          "label": "10 د"
        },
        {
          "id": "p2",
          "x": 94,
          "y": 95,
          "label": "30 د"
        }
      ],
      "ruptureAttendueId": "p10",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "100",
      "valeurArriveeAttendue": "95",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "100",
        "0",
        "95",
        "0"
      ],
      "choixUnites": [
        "و.إ",
        "%"
      ],
      "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
      "sujetLabel": "نشاط الريبونوكلياز (%)",
      "domaines": [
        {
          "id": "p0",
          "label": "من 0 إلى 10 د (إضافة يوريا)",
          "labelCourt": "0–10 د",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "0",
          "valeurDepartAttendue": "100",
          "valeurArriveeAttendue": "0"
        },
        {
          "id": "p10",
          "label": "نقطة الانكسار عند 10 د",
          "labelCourt": "10 د",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "0",
          "valeurDepartAttendue": "100",
          "valeurArriveeAttendue": "0"
        },
        {
          "id": "p30",
          "label": "من 10 إلى 30 د (غسل اليوريا)",
          "labelCourt": "10–30 د",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "95",
          "valeurDepartAttendue": "0",
          "valeurArriveeAttendue": "95"
        }
      ],
      "axeXLabel": "الزمن (د)",
      "axeYLabel": "نشاط الريبونوكلياز (%)",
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
          "val": 100,
          "etiquette": "100"
        },
        {
          "x": 38,
          "val": 0,
          "etiquette": "0"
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
          "x": 38,
          "label": "10 د"
        },
        {
          "x": 94,
          "label": "30 د"
        }
      ],
      "tendancesChoix": [
        {
          "id": "pic",
          "label": "↗↘ قمة ثمّ انخفاض"
        },
        {
          "id": "v",
          "label": "↘↗ انخفاض ثمّ ارتفاع ↘↗"
        },
        {
          "id": "stable",
          "label": "ثابتة"
        }
      ],
      "conclusions": [
        {
          "texte": "إزالة اليوريا أعادت انطواء الريبونوكلياز واستعاد نشاطه الإنزيمي تقريبًا.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ النشاط يمرّ من 100% إلى 0% ثمّ يعود إلى 95% مع الزمن.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ غسل اليوريا أعاد تركيب السلسلة الببتيدية من الأحماض الأمينية.",
          "correct": false,
          "feedback": "إعادة التركيب الببتيدي تفسير خاطئ خارج «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u2-cysteine-serine-pont",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "stylo",
    "titre": "استبدال السيستئين بالسيرين وفقدان الوظيفة",
    "duree": "≈ 3 د",
    "ideeBac": "غياب Cys يمنع جسر S–S أساسيًا فتنفتح البنية الثالثية ويزول النشاط.",
    "defi": {
      "id": "u2-cysteine-serine-pont",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "unitId": "u2",
      "probleme": "لماذا يفقد بروتين كامل الطول نشاطه تمامًا بعد استبدال سيستئين واحد بسيرين؟",
      "docA": "بروتين طبيعي: طول كامل · بنية مغلقة · نشاط 100% | بروتين مستبدَل: طول كامل · بنية مفتوحة · نشاط 0%.",
      "docB": "السيستئين الطبيعي يشكّل جسرًا ثنائي الكبريت S–S أساسيًا؛ السيرين بدونه لا يملك مجموعة -SH لربط الجسر.",
      "visuel": {
        "kind": "tableau",
        "titreAr": "الوثيقة (أ): مقارنة بروتين طبيعي وبروتين مستبدَل",
        "colonnes": ["بروتين طبيعي", "بروتين مستبدَل"],
        "lignes": [
          { "enteteAr": "طول السلسلة", "cellules": ["كامل", "كامل"] },
          { "enteteAr": "البنية الفراغية", "cellules": ["مغلقة", "مفتوحة"], "accent": "alerte" },
          { "enteteAr": "النشاط الوظيفي", "cellules": ["100%", "0%"], "accent": "alerte" }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "البروتين المستبدَل كامل الطول لكنّ بنيته مفتوحة ونشاطه معدوم تمامًا",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "استبدل السيستئينُ السيرينَ فمنع تشكّل جسر S–S أساسي",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "غياب مجموعة -SH يظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "منع الاستبدالُ تركيبَ السلسلة الببتيدية من أحماضها الأمينية",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! طول البروتين بقي كاملًا في الشكل (أ)."
            }
          ]
        },
        {
          "question": "ما الأثر الجزيئي المباشر لغياب السيستئين؟",
          "choix": [
            {
              "texte": "زوال مجموعة -SH يمنع جسر S–S الأساسي فتنفتح البنية الثلاثية للبروتين",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يموت البروتين مباشرةً عند استبدال أيّ حمض أميني",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق الحلقة الجزيئية (الجسر الأساسي)!"
            },
            {
              "texte": "يغيّر السيرينُ رامزةَ التشفير في الـ ARNm المقابل له",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "الاستبدال في البروتين لا في رامزة الـ ARNm."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "غياب -SH عند الاستبدال ← لا جسر S–S أساسي ← بنية مفتوحة ونشاط 0% رغم الطول الكامل",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن البنية المفتوحة تعني نشاطًا صفريًا مهما كان طول السلسلة الببتيدية.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "تكرار لنتيجة (أ) دون آلية الجسر الأساسي."
            },
            {
              "texte": "توقّفت الترجمة مبكّرًا فنتج بروتين قصير بلا بنية ثلاثية ولا نشاط حيوي.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! الطول بقي كاملًا والأثر في الانطواء لا في الاستطالة."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u2-ph-liaisons-ioniques",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "stylo",
    "titre": "الحموضة وكسر الروابط الشاردية في البروتين",
    "duree": "≈ 3 د",
    "ideeBac": "عند pH=2 تتأين -COO⁻ إلى -COOH فتتلاشى الروابط الشاردية المثبّتة.",
    "defi": {
      "id": "u2-ph-liaisons-ioniques",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "unitId": "u2",
      "probleme": "لماذا يفقد بروتينٌ سليمُ السلسلة الأولية نشاطه عند pH = 2؟",
      "docA": "عند pH = 7: نشاط البروتين 100% وبنيته مغلقة | عند pH = 2: نشاط 0% وبنية مفتوحة، والسلسلة الأولية سليمة.",
      "docB": "عند pH = 2 تتأيّن جذور الأحماض الحامضية -COO⁻ إلى -COOH فتختفي شحنتها السالبة وتتكسّر الروابط الشاردية.",
      "visuel": {
        "kind": "barres",
        "titreAr": "الوثيقة (أ): نشاط البروتين عند pH = 7 مقابل pH = 2",
        "uniteAr": "%",
        "maxY": 100,
        "groupes": [
          {
            "labelAr": "pH = 7 (بنية مغلقة)",
            "barres": [{ "labelAr": "النشاط", "valeur": 100, "valeurAffichee": "100%", "couleur": "emeraude" }]
          },
          {
            "labelAr": "pH = 2 (بنية مفتوحة)",
            "barres": [{ "labelAr": "النشاط", "valeur": 0, "valeurAffichee": "0%", "couleur": "rose" }]
          }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "عند pH = 2 يزول نشاط البروتين وتنفتح بنيته رغم سلامة سلسلته الأولية",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "تتأيّن جذور الأحماض -COO⁻ إلى -COOH فتختفي الشحنة السالبة",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "تأيّن الجذور يظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "الحموضة تكسر الروابط الببتيدية في السلسلة الأولية للبروتين",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! السلسلة الأولية سليمة عند pH = 2 في الشكل (أ)."
            }
          ]
        },
        {
          "question": "ما الأثر الجزيئي المباشر للحموضة على الروابط؟",
          "choix": [
            {
              "texte": "تحوّل -COO⁻ إلى -COOH يلغي الشحنة السالبة فيتكسّر الرابط الشاردي المثبّت",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "تتحلّل البنية كلّيًا فيذوب البروتين مباشرةً في الوسط الحامضي",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق الحلقة الجزيئية (إلغاء الشحنة)!"
            },
            {
              "texte": "يرتبط البروتون H⁺ بمواقع التثبيت في موقع الفعّال للإنزيم",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "الأثر الموثّق على الروابط الشاردية لا على موقع فعّال."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "عند pH = 2 يتأيّن -COO⁻ إلى -COOH ← زوال الشحنة السالبة ← كسر الروابط الشاردية وفقدان الوظيفة",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن نشاط البروتين يساوي 0% عند pH = 2 رغم سلامة السلسلة الأولية.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "تكرار لنتيجة (أ) دون آلية إلغاء الشحنة."
            },
            {
              "texte": "كسرت الحموضة الروابط الببتيدية فتفكّكت السلسلة الأولية إلى أحماضها.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! السلسلة الأولية بقيت سليمة والأثر على الشاردية."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u2-correcteur-niveaux-structuraux",
    "uniteId": "u2",
    "unitId": "u2",
    "engine": "texte_schema",
    "titre": "عين المصحّح: المستويات البنائية الأربع للبروتين",
    "duree": "≈ 3 د",
    "ideeBac": "البنية الثالثية بالروابط الضعيفة والرباعية بعدد سلاسل متعدّد.",
    "defi": {
      "id": "u2-correcteur-niveaux-structuraux",
      "uniteLabel": "الوحدة 2 · العلاقة بين بنية البروتين ووظيفته",
      "unitId": "u2",
      "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
      "type": "correcteur",
      "regleOr": "المصحّح الرسمي: خطآن منهجيان/علميان (−0.50 ن لكلّ منهما).",
      "etapes": [],
      "segmentsCopie": [
        {
          "id": "seg1",
          "texte": "البنية الأولية هي تتابع الأحماض الأمينية بالروابط الببتيدية على طول السلسلة.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg2",
          "texte": "تُحفظ البنية الثالثية بالروابط الببتيدية وحدها عبر السلسلة المنطوية.",
          "cout": 0.5,
          "explication": "خطأ علمي: البنية الثالثية تثبّتها روابط ضعيفة (هيدروجينية وشاردية وكارهة للماء وجسور S–S)، أما الببتيدية فتثبّت الأولية (−0.50 ن)"
        },
        {
          "id": "seg3",
          "texte": "تتحدّد البنية الرباعية بعدد السلاسل الببتيدية وتجميعها معًا.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg4",
          "texte": "تتكوّن البنية الرباعية من سلسلة ببتيدية واحدة ملتفة حول نفسها.",
          "cout": 0.5,
          "explication": "خطأ علمي: الرباعية تجميع سلسلتين فأكثر، والسلسلة الواحدة المنطوية هي الثالثية (−0.50 ن)"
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
