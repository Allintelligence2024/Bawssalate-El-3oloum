import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U5: BanqueDefi[] = [
  {
    "id": "u5-integration-gaba",
    "uniteId": "u5",
    "unitId": "u5",
    "engine": "stylo",
    "titre": "الإدماج العصبي وتأثير GABA",
    "duree": "≈ 2 د",
    "ideeBac": "الإدماج العصبي = محصّلة جبرية (PPSE + PPSI) على مستوى القطعة الابتدائية (SI) مقارنةً بالعتبة.",
    "defi": {
      "id": "u5-integration-gaba",
      "uniteLabel": "الوحدة 5 · دور البروتينات في الاتصال العصبي",
      "probleme": "كيف يمنع تنبيه العصبون المثبّط (N2) توليد كمون عمل رغم تنبيه العصبون المنبّه (N1)؟",
      "docA": "تنبيه N1 وحده: تسجيل زوال استقطاب يتجاوز العتبة ← كمون عمل | تنبيه N1 + N2 معًا: تسجيل كمون غشائي دون العتبة ← بقاء العصبون في حالة راحة.",
      "docB": "عند تنبيه N2، يتحرّر الوسيط GABA في الشقّ المشبكي ويتثبّت على مستقبلاته القنوية في الغشاء بعد المشبكي، فتدخل شوارد Cl⁻ إلى الهيولى.",
      "visuel": {
        "kind": "tableau",
        "titreAr": "الوثيقة (أ): أثر تنبيه N1 وحده مقابل N1 + N2 معًا",
        "colonnes": ["نوع التسجيل الغشائي", "النتيجة المسجّلة"],
        "lignes": [
          { "enteteAr": "تنبيه N1 وحده", "cellules": ["زوال استقطاب يتجاوز العتبة", "توليد كمون عمل"] },
          { "enteteAr": "تنبيه N1 + N2 معًا", "cellules": ["كمون غشائي دون العتبة", "بقاء العصبون في راحة"], "accent": "alerte" }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "تنبيه العصبون N2 يُنقص من سعة زوال الاستقطاب الناتج عن N1 فيمنع بلوغ العتبة",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "العصبون N2 يحرّر المبلّغ GABA الذي يفتح قنوات Cl⁻",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "الوسيط GABA ودخول Cl⁻ يظهران في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "العصبون N2 يضاعف سعة زوال الاستقطاب ليولّد كمون عمل",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! مع تنبيه N1+N2 بقي الكمون دون العتبة."
            }
          ]
        },
        {
          "question": "ما النتيجة الجزيئية المباشرة لتحرّر GABA؟",
          "choix": [
            {
              "texte": "دخول شوارد Cl⁻ يولّد كمونًا بعد مشبكي تثبيطيًا (PPSI / فرط استقطاب) يُدمج جبريًا مع PPSE",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يبقى العصبون بعد المشبكي في حالة راحة تامة ولا تنتقل أي سيالة عصبية عبره",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق دخول Cl⁻ وتوليد PPSI والتجميع الجبري (0.75 ن)!"
            },
            {
              "texte": "يثبّط الوسيط GABA قنوات Na⁺ الفولطية في غشاء المحور الأسطواني مباشرةً ويمنع الكمون",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "GABA يعمل على مستقبلات قنوية بعد مشبكية (دخول Cl⁻) لا على قنوات Na⁺ الفولطية في المحور."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "يدمج العصبون بعد المشبكي جبريًا PPSE (N1) وPPSI من دخول Cl⁻ بفعل GABA (N2) ← المحصّلة دون العتبة فيبقى في كمون راحة.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن تنبيه العصبونين قبل المشبكيين N1 وN2 معًا لا يولّد كمون عمل في العصبون بعد المشبكي نهائيًا.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا يكرر نتيجة الشكل (أ) دون آلية PPSI والتجميع الجبري."
            },
            {
              "texte": "خروج شوارد Na⁺ من العصبون بعد المشبكي بفعل GABA يسبّب زوال استقطاب سريع لغشاء هذا العصبون.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! GABA يسبّب دخول Cl⁻ وفرط استقطاب (PPSI) لا زوال استقطاب."
            }
          ]
        }
      ]
    }
  }
,
{
  "id": "u5-morphine-douleur",
  "uniteId": "u5",
  "unitId": "u5",
  "engine": "poches",
  "titre": "المورفين ومسار الألم",
  "duree": "≈ 2 د",
  "ideeBac": "المورفين ناهض للإنكيفالين فيسدّ مستقبلات الأفيون ويمنع انتقال رسالة الألم.",
  "defi": {
    "id": "u5-morphine-douleur",
    "uniteLabel": "الوحدة 5 · دور البروتينات في الاتصال العصبي",
    "unitId": "u5",
    "consigneJetons": [
      "باستغلال",
      "معطيات",
      "الوثيقة",
      "(1)،",
      "بيّن",
      "كيف",
      "يسكّن",
      "المورفين",
      "الألم",
      "دون",
      "منع",
      "انتقال",
      "الرسالة",
      "العصبية",
      "على",
      "مستوى",
      "الألياف",
      "الحسية."
    ],
    "requiredTokens": [
      "باستغلال معطيات الوثيقة (1)،",
      "بيّن كيف يسكّن المورفين الألم",
      "دون منع انتقال الرسالة العصبية على مستوى الألياف الحسية."
    ],
    "optionalContextTokens": [],
    "blocs": [
      {
        "id": "b1",
        "label": "استغلال الوثيقة (1) + المطلوب",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "آلية تسكين المورفين على مستوى المشبك",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "حصر الأثر: لا منع لانتقال الرسالة على الألياف الحسية",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال معطيات الوثيقة (1)،…",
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
          "planStepAr": "استغلال الوثيقة (1) + المطلوب",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "expliquer",
          "labelAr": "آلية تسكين الألم",
          "planStepAr": "آلية تسكين المورفين على مستوى المشبك",
          "tokenIds": [
            "بيّن"
          ]
        },
        {
          "id": "limite",
          "labelAr": "عدم منع الرسالة على الألياف",
          "planStepAr": "حصر الأثر: لا منع لانتقال الرسالة على الألياف الحسية",
          "tokenIds": [
            "دون"
          ]
        }
      ],
      "toleratedTokenIds": [
        "معطيات",
        "الوثيقة",
        "(1)،"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "باستغلال معطيات الوثيقة (1)،",
        "type": "trigger",
        "plan": "استغلال الوثيقة (1) + المطلوب"
      },
      {
        "id": "s2",
        "texte": " يرتبط المورفين بمستقبلات الإنكيفالين على العصبون بعد المشبكي فيثبّط إفراز المبلغ العصبي للألم،",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "بيّن كيف يسكّن المورفين الألم",
        "type": "trigger",
        "plan": "آلية تسكين المورفين على مستوى المشبك"
      },
      {
        "id": "s4",
        "texte": " عبر قطع انتقال رسالة الألم على مستوى المشبك المثبِّط،",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "دون منع انتقال الرسالة العصبية على مستوى الألياف الحسية.",
        "type": "trigger",
        "plan": "حصر الأثر: لا منع لانتقال الرسالة على الألياف الحسية"
      }
    ],
    "copiePiegee": "يرتبط المورفين بمستقبلات الإنكيفالين فيمنع الإحساس بالألم على مستوى المشبك دون التأثير على الألياف الحسية.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — لم يستغلّ معطيات الوثيقة (1) ولم يصرّح بالفعل الإجرائي المطلوب",
        "correct": true,
        "feedback": "أغفل استغلال الوثيقة وصياغة المطلوب حرفيًا."
      },
      {
        "id": "c2",
        "texte": "يأخذ 2/2 لأنّ الشرح العلمي صحيح كامل عن دور المورفين",
        "correct": false,
        "feedback": "العلم صحيح لكن منهجية التعليمة (استغلال/بيّن/دون) غير منفّذة."
      },
      {
        "id": "c3",
        "texte": "إجابة خاطئة لأنّ المورفين ينشّط نقل رسالة الألم في المشبك",
        "correct": false,
        "feedback": "المورفين يثبّط نقل رسالة الألم لا ينشّطه."
      }
    ],
    "feedbackPiege": "العلم صحيح لكن التعليمة تطلب استغلال الوثيقة وبيان الآلية مع حصر الأثر على المشبك."
  }
}
,
{
  "id": "u5-ttx-sodium-courant",
  "uniteId": "u5",
  "unitId": "u5",
  "engine": "squelette",
  "titre": "سمّ TTX والتيار الداخلي للـ Na⁺",
  "duree": "≈ 2 د",
  "ideeBac": "انخفاض تيار Na⁺ مع TTX يدلّ على حجب قنوات Na⁺ الفولطية.",
  "defi": {
    "id": "u5-ttx-sodium-courant",
    "uniteLabel": "الوحدة 5 · دور البروتينات في الاتصال العصبي",
    "unitId": "u5",
    "consigne": "قارن شدّة التيار الداخلي للـ Na⁺ في الليف العادي وفي وجود TTX.",
    "type": "barres",
    "courbe": [],
    "points": [],
    "ruptureAttendueId": "p-temoin",
    "tendanceAttendue": "baisse",
    "valeurDepartAttendue": "90",
    "valeurArriveeAttendue": "5",
    "uniteAttendue": "pA",
    "choixValeurs": [
      "90",
      "5",
      "45",
      "0"
    ],
    "choixUnites": [
      "pA",
      "mV",
      "ms"
    ],
    "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
    "sujetLabel": "شدّة تيار Na⁺ الداخل (pA)",
    "domaines": [
      {
        "id": "temoin",
        "label": "ليف عصبي عادي (شاهد)",
        "labelCourt": "شاهد (90)",
        "tendanceAttendue": "stable",
        "valeurAttendue": "90",
        "valeurDepartAttendue": "90",
        "valeurArriveeAttendue": "90"
      },
      {
        "id": "ttx",
        "label": "ليف عصبي + TTX",
        "labelCourt": "مع TTX (5)",
        "tendanceAttendue": "baisse",
        "valeurAttendue": "5",
        "valeurDepartAttendue": "90",
        "valeurArriveeAttendue": "5"
      }
    ],
    "axeXLabel": "الحالة",
    "axeYLabel": "شدّة تيار Na⁺ الداخل (pA)",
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
        "val": 90,
        "etiquette": "90"
      },
      {
        "x": 82,
        "val": 5,
        "etiquette": "5"
      }
    ],
    "etiquettesX": [
      {
        "x": 18,
        "label": "ليف شاهد"
      },
      {
        "x": 82,
        "label": "ليف + TTX"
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
        "texte": "يثبّط TTX دخول Na⁺ إلى الليف العصبي فيُضعِف التيار الداخلي بشدّة.",
        "correct": true,
        "feedback": "استنتاج صحيح يضيف معنى حجب التيار الداخلي."
      },
      {
        "texte": "نستنتج أنّ شدّة التيار الداخلي تنخفض من 90 pA إلى 5 pA بوجود TTX.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ TTX يفتح قنوات Na⁺ الفولطية فيزيد نفاذية الغشاء للأيونات.",
        "correct": false,
        "feedback": "تفسير خاطئ عكس المعطى وخارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u5-potentiel-action-pa",
  "uniteId": "u5",
  "unitId": "u5",
  "engine": "squelette",
  "titre": "مراحل كمون العمل الغشائي",
  "duree": "≈ 2 د",
  "ideeBac": "زوال ثمّ عودة الاستقطاب مع فرط استقطاب عابر = كمون عمل نموذجي.",
  "defi": {
    "id": "u5-potentiel-action-pa",
    "uniteLabel": "الوحدة 5 · دور البروتينات في الاتصال العصبي",
    "unitId": "u5",
    "consigne": "حلّل تطوّر الكمون الغشائي المسجَّل على مستوى الليف العصبي بدلالة الزمن.",
    "type": "double",
    "courbe": [
      {
        "x": 4,
        "y": -70
      },
      {
        "x": 50,
        "y": 30
      },
      {
        "x": 94,
        "y": -80
      }
    ],
    "points": [
      {
        "id": "p0",
        "x": 4,
        "y": -70,
        "label": "0 ms"
      },
      {
        "id": "p1",
        "x": 50,
        "y": 30,
        "label": "1 ms"
      },
      {
        "id": "p2",
        "x": 94,
        "y": -80,
        "label": "3 ms"
      }
    ],
    "ruptureAttendueId": "p1",
    "tendanceAttendue": "baisse",
    "valeurDepartAttendue": "-70",
    "valeurArriveeAttendue": "-80",
    "uniteAttendue": "mV",
    "choixValeurs": [
      "-70",
      "30",
      "-80",
      "0"
    ],
    "choixUnites": [
      "mV",
      "pA",
      "ms"
    ],
    "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
    "sujetLabel": "الكمون الغشائي (mV)",
    "domaines": [
      {
        "id": "p0",
        "label": "من 0 إلى 1 ms (زوال الاستقطاب)",
        "labelCourt": "0–1 ms",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "30",
        "valeurDepartAttendue": "-70",
        "valeurArriveeAttendue": "30"
      },
      {
        "id": "p1",
        "label": "قمة كمون العمل عند 1 ms",
        "labelCourt": "1 ms",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "30",
        "valeurDepartAttendue": "-70",
        "valeurArriveeAttendue": "30"
      },
      {
        "id": "p2",
        "label": "من 1 إلى 3 ms (عودة الاستقطاب)",
        "labelCourt": "1–3 ms",
        "tendanceAttendue": "baisse",
        "valeurAttendue": "-80",
        "valeurDepartAttendue": "30",
        "valeurArriveeAttendue": "-80"
      }
    ],
    "axeXLabel": "الزمن (ms)",
    "axeYLabel": "الكمون الغشائي (mV)",
    "yMin": -80,
    "yMax": 40,
    "graduationsY": [
      -80,
      -40,
      0,
      40
    ],
    "courbeValeurs": [
      {
        "x": 4,
        "val": -70,
        "etiquette": "-70"
      },
      {
        "x": 50,
        "val": 30,
        "etiquette": "+30"
      },
      {
        "x": 94,
        "val": -80,
        "etiquette": "-80"
      }
    ],
    "etiquettesX": [
      {
        "x": 4,
        "label": "0 ms"
      },
      {
        "x": 50,
        "label": "1 ms"
      },
      {
        "x": 94,
        "label": "3 ms"
      }
    ],
    "tendancesChoix": [
      {
        "id": "hausse",
        "label": "ارتفاع ثمّ عودة ↗↘"
      },
      {
        "id": "baisse",
        "label": "انخفاض مستمرّ ↘"
      },
      {
        "id": "stable",
        "label": "ثبات حول -70"
      }
    ],
    "conclusions": [
      {
        "texte": "يسجّل الليف كمون عمل: زوال استقطاب سريع ثمّ عودة استقطاب تتجاوز كمون الراحة.",
        "correct": true,
        "feedback": "استنتاج صحيح يصف مراحل كمون العمل دون تكرار الأرقام."
      },
      {
        "texte": "نستنتج أنّ الكمون ينتقل من -70 إلى +30 ثمّ إلى -80 mV خلال 3 ms.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ خروج Na⁺ يسبّب زوال الاستقطاب ثمّ دخول K⁺ يعيد الاستقطاب.",
        "correct": false,
        "feedback": "تفسير شاردي خاطئ وعكس الواقع وخارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u5-cocaine-dopamine",
  "uniteId": "u5",
  "unitId": "u5",
  "engine": "stylo",
  "titre": "الكوكايين وإطالة تأثير الدوبامين",
  "duree": "≈ 3 د",
  "ideeBac": "تعطيل ناقلات إعادة الامتصاص يُبقي الدوبامين في الشقّ فيُطيل التنبيه.",
  "defi": {
    "id": "u5-cocaine-dopamine",
    "uniteLabel": "الوحدة 5 · دور البروتينات في الاتصال العصبي",
    "unitId": "u5",
    "probleme": "كيف يزيد الكوكايين مدّة الإحساس بالنشوة في المشبك الدوباميني؟",
    "docA": "عصبون بعد مشبكي: دون كوكايين ← تنبيه قصير المدة | مع كوكايين ← تنبيه أطول وأشدّ (نشوة مستمرّة).",
    "docB": "يرتبط الكوكايين بناقلات إعادة امتصاص الدوبامين في الغشاء قبل المشبكي فيعطّلها ويمنع استرجاع الدوبامين.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): مقارنة تنبيه العصبون بعد المشبكي بوجود الكوكايين",
      "colonnes": ["مدّة التنبيه", "الشدّة الملاحظة"],
      "lignes": [
        { "enteteAr": "دون كوكايين", "cellules": ["قصيرة", "اعتيادية"] },
        { "enteteAr": "مع كوكايين", "cellules": ["أطول", "أشدّ (نشوة مستمرّة)"], "accent": "alerte" }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "بوجود الكوكايين يطول التنبيه ويشتدّ في العصبون بعد المشبكي مقارنةً بالشاهد",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "الكوكايين يعطّل ناقلات إعادة امتصاص الدوبامين في الغشاء قبل المشبكي",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "آلية تعطيل النواقل تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "الكوكايين يمنع إفراز الدوبامين في الشقّ المشبكي أصلًا",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! التنبيه بعد المشبكي ازداد ولم ينعدم."
          }
        ]
      },
      {
        "question": "ما الأثر الجزيئي المباشر الموضّح في (ب)؟",
        "choix": [
          {
            "texte": "تعطيل نواقل إعادة الامتصاص يُبقي الدوبامين متراكمًا في الشقّ المشبكي مدة أطول",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "يزداد الإحساس بالنشوة مباشرةً عند تعاطي الكوكايين",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (تراكم الدوبامين في الشقّ)!"
          },
          {
            "texte": "يرتبط الكوكايين بمستقبلات الدوبامين بعد المشبكية فيمنع تنبيهها",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "الهدف الموثّق هو ناقلات إعادة الامتصاص قبل المشبكية."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "تعطيل إعادة امتصاص الدوبامين ← بقاؤه في الشقّ مدة أطول ← تنبيه مستقبلات بعد مشبكية مستمرّ",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن الكوكايين يطيل مدّة الإحساس بالنشوة لدى المتعاطي.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون آلية تراكم الدوبامين في الشقّ."
          },
          {
            "texte": "أوقف الكوكايين إفراز الدوبامين فارتاح العصبون بعد المشبكي تمامًا.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الدوبامين بقي في الشقّ والتنبيه ازداد."
          }
        ]
      }
    ]
  }
},
{
  "id": "u5-correcteur-repos-pompe",
  "uniteId": "u5",
  "unitId": "u5",
  "engine": "texte_schema",
  "titre": "عين المصحّح: كمون الراحة ومضخّة Na⁺/K⁺",
  "duree": "≈ 3 د",
  "ideeBac": "المضخّة تعمل عكس التدرّج وتستهلك ATP وNa⁺ أعلى خارجًا.",
  "defi": {
    "id": "u5-correcteur-repos-pompe",
    "uniteLabel": "الوحدة 5 · دور البروتينات في الاتصال العصبي",
    "unitId": "u5",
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
        "texte": "في حالة الراحة يكون الكمون الغشائي سالبًا نحو -70 mV تقريبًا.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "تنقل مضخّة Na⁺/K⁺ الأيونات وفق تدرّجها دون استهلاك أيّ طاقة ATP.",
        "cout": 0.5,
        "explication": "خطأ علمي: المضخّة تنقل Na⁺ وK⁺ عكس تدرّجهما وتستهلك ATP (نقل فعّال) (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "يساهم التسرب غير المتكافئ لـ K⁺ وNa⁺ في الحفاظ على استقطاب الغشاء.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "تركيز Na⁺ أعلى داخل الليف العصبي منه في الوسط الخارجي عند الراحة.",
        "cout": 0.5,
        "explication": "خطأ علمي: Na⁺ أعلى خارج الليف وK⁺ أعلى داخله عند الراحة (−0.50 ن)"
      }
    ]
  }
},
{
  "id": "u5-correcteur-pa-ionique",
  "uniteId": "u5",
  "unitId": "u5",
  "engine": "texte_schema",
  "titre": "عين المصحّح: التفسير الشاردي لكمون العمل",
  "duree": "≈ 3 د",
  "ideeBac": "زوال الاستقطاب بدخول Na⁺ وعودة الاستقطاب بخروج K⁺ عبر قنوات فولطية.",
  "defi": {
    "id": "u5-correcteur-pa-ionique",
    "uniteLabel": "الوحدة 5 · دور البروتينات في الاتصال العصبي",
    "unitId": "u5",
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
        "texte": "عند التنبيه الفوق عتبي تفتح قنوات Na⁺ الفولطية فيغمر Na⁺ الهيولى.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "يحدث زوال الاستقطاب بخروج K⁺ من الليف وتحدث عودة الاستقطاب بدخول Na⁺.",
        "cout": 0.5,
        "explication": "خطأ علمي: زوال الاستقطاب بدخول Na⁺ وعودة الاستقطاب بخروج K⁺ (العكس تمامًا) (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "تُغلق قنوات Na⁺ الفولطية ثمّ تنفتح قنوات K⁺ الفولطية تدريجيًا.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "قنوات Na⁺ على طول المحور الأسطواني قنوات كيميو-معتمدة تفتحها النواقل.",
        "cout": 0.5,
        "explication": "خطأ علمي: قنوات Na⁺ المحورية فولطية-الاعتماد (تفتح بتغيّر الكمون)، الكيميو-معتمدة على الغشاء بعد المشبكي (−0.50 ن)"
      },
      {
        "id": "seg5",
        "texte": "تعيد مضخّة Na⁺/K⁺ توزيع الأيونات بعد فرط الاستقطاب لاستعادة الراحة.",
        "cout": 0,
        "explication": "مقطع سليم."
      }
    ]
  }
}
];
