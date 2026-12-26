import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U8: BanqueDefi[] = [
  {
    "id": "u8-lumiere-obscurite-o2",
    "uniteId": "u8",
    "unitId": "u8",
    "engine": "squelette",
    "titre": "تبادلات O₂ في الضوء ثمّ الظلام",
    "duree": "≈ 2 د",
    "ideeBac": "التنفّس مستمرّ ليلًا ونهارًا؛ في الضوء يطغى طرح O₂ بالتركيب الضوئي، وفي الظلام يظهر استهلاك التنفّس.",
    "defi": {
      "id": "u8-lumiere-obscurite-o2",
      "uniteLabel": "الوحدة 8 · توظيف المكتسبات الطاقوية",
      "consigne": "حلّل تطوّر تركيز O₂ في الوسط بدلالة الزمن والظروف.",
      "type": "double",
      "courbe": [
        {
          "x": 5,
          "y": 70
        },
        {
          "x": 50,
          "y": 10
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
          "y": 70,
          "label": "0 د"
        },
        {
          "id": "p10",
          "x": 50,
          "y": 10,
          "label": "10 د",
          "estRupture": true
        },
        {
          "id": "p20",
          "x": 95,
          "y": 85,
          "label": "20 د"
        }
      ],
      "ruptureAttendueId": "p10",
      "tendanceAttendue": "hausse",
      "valeurDepartAttendue": "6",
      "valeurArriveeAttendue": "4",
      "uniteAttendue": "mg/L",
      "choixValeurs": [
        "6",
        "14",
        "4",
        "10"
      ],
      "choixUnites": [
        "mg/L",
        "و.إ",
        "غ"
      ],
      "regleOr": "في «حلّل»: قسّم المجالين قبل/بعد نقطة التحوّل واستنتج دون تفسير.",
      "sujetLabel": "تركيز O₂ في الوسط",
      "domaines": [
        {
          "id": "p0",
          "label": "0 د",
          "labelCourt": "0 د",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "6",
          "valeurDepartAttendue": "6",
          "valeurArriveeAttendue": "6"
        },
        {
          "id": "p10",
          "label": "10 د",
          "labelCourt": "10 د",
          "tendanceAttendue": "stable",
          "valeurAttendue": "14",
          "valeurDepartAttendue": "6",
          "valeurArriveeAttendue": "14"
        },
        {
          "id": "p20",
          "label": "20 د",
          "labelCourt": "20 د",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "4",
          "valeurDepartAttendue": "14",
          "valeurArriveeAttendue": "4"
        }
      ],
      "axeXLabel": "الزمن (د)",
      "axeYLabel": "تركيز O₂ في الوسط (mg/L)",
      "courbeValeurs": [
        {
          "x": 4,
          "val": 6,
          "etiquette": "6"
        },
        {
          "x": 50,
          "val": 14,
          "etiquette": "14"
        },
        {
          "x": 96,
          "val": 4,
          "etiquette": "4"
        }
      ],
      "yMin": 0,
      "yMax": 16,
      "graduationsY": [
        0,
        4,
        8,
        12,
        16
      ],
      "etiquettesX": [
        {
          "x": 4,
          "label": "0"
        },
        {
          "x": 50,
          "label": "10 د"
        },
        {
          "x": 96,
          "label": "20 د"
        }
      ],
      "tendancesChoix": [
        {
          "id": "stable",
          "label": "ثبات عند 14"
        },
        {
          "id": "pic",
          "label": "تزايد في الضوء ثمّ تناقص في الظلام ↗↘"
        },
        {
          "id": "baisseContinue",
          "label": "تناقص مستمرّ ↘"
        }
      ],
      "conclusions": [
        {
          "texte": "تطرح الخلية اليخضورية O₂ في الضوء (غلبة التركيب الضوئي) وتستهلكه في الظلام (استمرار التنفّس).",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ O₂ ارتفع من 6 إلى 14 ثمّ انخفض إلى 4 mg/L.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ O₂ ناتج عن التحلّل الضوئي للماء في PSII ومستهلَك كمستقبل نهائي في الميتوكوندري.",
          "correct": false,
          "feedback": "تفسير آلي خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u8-atp-intermediaire",
    "uniteId": "u8",
    "unitId": "u8",
    "engine": "stylo",
    "titre": "الـ ATP كوسيط طاقوي مشترك",
    "duree": "≈ 2 د",
    "ideeBac": "ATP = الوسيط الطاقوي المباشر بين تفاعلات التحويل الطاقوي والنشاطات الخلوية (حركة، بناء، نقل فعّال).",
    "defi": {
      "id": "u8-atp-intermediaire",
      "uniteLabel": "الوحدة 8 · توظيف المكتسبات الطاقوية",
      "probleme": "كيف يؤكّد تثبيط تركيب الـ ATP أنّ الميتوكوندري والصانعة لا تغذّيان النشاطات الخلوية مباشرةً بالضوء أو الغلوكوز؟",
      "docA": "خلية مزوّدة بغلوكوز + O₂ + مثبّط لإنزيم ATP سنتاز: تتوقّف حركة السيتوبلازم والنقل الفعّال وتركيب البروتين، وتُستأنف فور حقن ATP مباشرةً.",
      "docB": "تحوّل الصانعة الطاقة الضوئية إلى طاقة كيميائية كامنة في المادة العضوية، وتحوّلها الميتوكوندري إلى ATP؛ وتتحرّر طاقة إماهة ATP (ADP + Pi) لتشغيل البناء والحركة والنقل الفعّال.",
      "visuel": {
        "kind": "tableau",
        "titreAr": "الوثيقة (أ): النشاطات الخلوية بوجود مثبّط ATP سنتاز",
        "colonnes": ["الشرط التجريبي", "حركة السيتوبلازم والنقل وتركيب البروتين"],
        "lignes": [
          { "enteteAr": "غلوكوز + O₂ + مثبّط", "cellules": ["غياب حقن ATP", "تتوقّف"] },
          { "enteteAr": "نفس الوسط + حقن ATP", "cellules": ["حقن ATP مباشرةً", "تُستأنف فورًا"], "accent": "alerte" }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "النشاطات الخلوية المستهلكة للطاقة تعتمد مباشرةً على توفّر الـ ATP لا على الغلوكوز وحده",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إماهة الرابطة الفوسفاتية للـ ATP تحرّر 30.5 kJ/mol",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "القيمة الطاقوية وآلية الإماهة تظهران في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "الخلية تستعمل الغلوكوز مباشرةً في النقل الفعّال دون تحويل",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! توقّف النشاط رغم وجود الغلوكوز يثبت عدم استعماله مباشرةً."
            }
          ]
        },
        {
          "question": "ما الدور الذي يوضّحه الشكل (ب) لـ ATP؟",
          "choix": [
            {
              "texte": "إماهة الـ ATP هي المصدر المباشر للطاقة القابلة للاستعمال، وتُعيد التفاعلات الطاقوية فسفرة ADP + Pi باستمرار",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "تتوقّف كلّ وظائف الخلية الحيوية مباشرةً في غياب الطاقة القابلة للاستعمال",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق دور ATP كوسيط/تحويل مستمر (ADP+Pi ↔ ATP) (0.75 ن)!"
            },
            {
              "texte": "يُخزَّن الـ ATP داخل الخلية لعدّة أشهر كمدّخر طاقوي طويل الأمد بدل النشاء والدسم",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "ATP وسيط سريع الاستهلاك والتجديد وليس مدّخرًا طويل الأمد."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "توقّف النشاطات عند منع ATP واستئنافها بحقنه يثبت أنّ ATP وسيط طاقوي مشترك بين تفاعلات إنتاج الطاقة واستهلاكها.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن حقن جزيئات الـ ATP في الوسط ينشّط الخلية من جديد ويعيد جميع نشاطاتها الحيوية المتوقفة.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا يكرر نتيجة الشكل (أ) دون استخلاص دور ATP كوسيط مشترك."
            },
            {
              "texte": "التركيب الضوئي في الصانعة الخضراء يغني الخلية النباتية تمامًا عن الميتوكوندري وعن التنفس.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! الخلية النباتية تحتاج الميتوكوندري لإنتاج ATP في كلّ الظروف."
            }
          ]
        }
      ]
    }
  }
,
{
  "id": "u8-integration-chloro-mito",
  "uniteId": "u8",
  "unitId": "u8",
  "engine": "poches",
  "titre": "التكامل بين الصانعة والميتوكوندري",
  "duree": "≈ 2 د",
  "ideeBac": "تبادل O₂/CO₂ ومواد أيضية بين الصانعة والميتوكوندري مع ATP وسيط طاقوي.",
  "defi": {
    "id": "u8-integration-chloro-mito",
    "uniteLabel": "الوحدة 8 · ATP جزيئة وساطة في التحولات الطاقوية",
    "unitId": "u8",
    "consigneJetons": [
      "باستغلال",
      "المخطّط",
      "الوظيفي،",
      "بيّن",
      "أوجه",
      "التكامل",
      "بين",
      "الصانعة",
      "الخضراء",
      "والميتوكوندري",
      "في",
      "الخلية",
      "اليخضورية،",
      "ثمّ",
      "حدّد",
      "دور",
      "جزيئة",
      "ATP",
      "في",
      "هذا",
      "التكامل."
    ],
    "requiredTokens": [
      "باستغلال المخطّط الوظيفي،",
      "بيّن أوجه التكامل بين الصانعة الخضراء والميتوكوندري في الخلية اليخضورية،",
      "حدّد دور جزيئة ATP في هذا التكامل."
    ],
    "optionalContextTokens": [],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "blocs": [
      {
        "id": "b1",
        "label": "استغلال المخطّط (تبادل O₂/CO₂/غلوكوز)",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "بيان أوجه التكامل بين العضيتين",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "تحديد دور ATP وسيطًا طاقويًا",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال المخطّط الوظيفي،…",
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
          "planStepAr": "استغلال المخطّط (تبادل O₂/CO₂/غلوكوز)",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "montrer",
          "labelAr": "الفعل الإجرائي «بيّن»",
          "planStepAr": "بيان أوجه التكامل بين العضيتين",
          "tokenIds": [
            "بيّن"
          ]
        },
        {
          "id": "determiner",
          "labelAr": "الفعل الإجرائي «حدّد»",
          "planStepAr": "تحديد دور ATP وسيطًا طاقويًا",
          "tokenIds": [
            "حدّد"
          ]
        }
      ],
      "toleratedTokenIds": [
        "المخطّط",
        "الوظيفي،",
        "ثمّ"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "باستغلال المخطّط الوظيفي،",
        "type": "trigger",
        "plan": "استغلال المخطّط (تبادل O₂/CO₂/غلوكوز)"
      },
      {
        "id": "s2",
        "texte": " تتبادل الصانعة والميتوكوندري O₂ وCO₂ والغلوكوز، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "بيّن أوجه التكامل بين الصانعة الخضراء والميتوكوندري في الخلية اليخضورية،",
        "type": "trigger",
        "plan": "بيان أوجه التكامل بين العضيتين"
      },
      {
        "id": "s4",
        "texte": " فنواتج إحداهما موارد الأخرى، ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "حدّد دور جزيئة ATP في هذا التكامل.",
        "type": "trigger",
        "plan": "تحديد دور ATP وسيطًا طاقويًا"
      }
    ],
    "copiePiegee": "تُنتج الصانعة الخضراء المادة العضوية وتُهدمها الميتوكوندري لإنتاج الطاقة اللازمة للخلية.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — وصف عام دون تحديد التبادلات O₂/CO₂/غلوكوز ولا دور ATP كوسيط",
        "correct": true,
        "feedback": "الوصف عام ولم يستغل المخطّط ولم يحدّد دور ATP."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة لأنّه ذكر دور الصانعة والميتوكوندري بشكل صحيح",
        "correct": false,
        "feedback": "ذكر الدور العام لكن أغفل التبادلات الدقيقة ودور ATP."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ التكامل بين العضيتين معلوم في الدرس",
        "correct": false,
        "feedback": "المعلومة عامة والتعليمة تطلب استغلال المخطّط وتحديد دور ATP."
      }
    ],
    "feedbackPiege": "وصف عام دون استغلال التبادلات المتبادلة ولا تحديد ATP وسيطًا طاقويًا."
  }
},
{
  "id": "u8-auto-hetero-compare",
  "uniteId": "u8",
  "unitId": "u8",
  "engine": "poches",
  "titre": "مقارنة خلية ذاتية وغير ذاتية التغذية",
  "duree": "≈ 2 د",
  "ideeBac": "كلتا الخليتين تتنفسان لكن الذاتية تحول الطاقة الضوئية أولًا؛ المصدر النهائي هو الضوء.",
  "defi": {
    "id": "u8-auto-hetero-compare",
    "uniteLabel": "الوحدة 8 · ATP جزيئة وساطة في التحولات الطاقوية",
    "unitId": "u8",
    "consigneJetons": [
      "قارن",
      "بين",
      "التحوّلات",
      "الطاقوية",
      "في",
      "خلية",
      "ذاتية",
      "التغذية",
      "وخلية",
      "غير",
      "ذاتية",
      "التغذية،",
      "ثمّ",
      "استنتج",
      "المصدر",
      "النهائي",
      "للطاقة",
      "في",
      "الكائنات",
      "الحيّة."
    ],
    "requiredTokens": [
      "قارن بين التحوّلات الطاقوية في خلية ذاتية التغذية وخلية غير ذاتية التغذية،",
      "استنتج المصدر النهائي للطاقة في الكائنات الحيّة."
    ],
    "optionalContextTokens": [],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "blocs": [
      {
        "id": "b1",
        "label": "مقارنة التحوّلات (تركيب ضوئي+تنفّس مقابل تنفّس فقط)",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "استنتاج المصدر النهائي: الطاقة الضوئية",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "قارن بين التحوّلات الطاقوية…",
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
          "id": "comparer",
          "labelAr": "الفعل الإجرائي «قارن»",
          "planStepAr": "مقارنة التحوّلات (تركيب ضوئي+تنفّس مقابل تنفّس فقط)",
          "tokenIds": [
            "قارن"
          ]
        },
        {
          "id": "conclure",
          "labelAr": "الفعل الإجرائي «استنتج»",
          "planStepAr": "استنتاج المصدر النهائي: الطاقة الضوئية",
          "tokenIds": [
            "استنتج"
          ]
        }
      ],
      "toleratedTokenIds": [
        "بين",
        "ثمّ"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "قارن بين التحوّلات الطاقوية في خلية ذاتية التغذية وخلية غير ذاتية التغذية،",
        "type": "trigger",
        "plan": "مقارنة التحوّلات (تركيب ضوئي+تنفّس مقابل تنفّس فقط)"
      },
      {
        "id": "s2",
        "texte": " الذاتية تُحوّل الضوء إلى كيميائية كامنة ثمّ تتنفّس، وغير الذاتية تستورد المادة العضوية وتتنفّس فقط، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "استنتج المصدر النهائي للطاقة في الكائنات الحيّة.",
        "type": "trigger",
        "plan": "استنتاج المصدر النهائي: الطاقة الضوئية"
      }
    ],
    "copiePiegee": "الخلية الذاتية تقوم بالتركيب الضوئي فقط بينما غير الذاتية تقوم بالتنفّس لتأمين طاقتها.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — أغفل أنّ الخلية الذاتية تتنفّس أيضًا ولم يقارن التحوّلين كاملين",
        "correct": true,
        "feedback": "حصر الذاتية في التركيب الضوئي خطأ وأهمل المقارنة الكاملة."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة لأنّه فرّق بين الذاتية وغير الذاتية بشكل عام",
        "correct": false,
        "feedback": "التفريق عام لكنه أخطأ بإلغاء تنفّس الذاتية ولم يستنتج المصدر النهائي."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ المصدر النهائي للطاقة هو الضوء",
        "correct": false,
        "feedback": "الاستنتاج وحده صحيح لكن المقارنة المطلوبة ناقصة."
      }
    ],
    "feedbackPiege": "ألغى تنفّس الخلية الذاتية وقدّم وصفًا ناقصًا بلا مقارنة كاملة."
  }
},
{
  "id": "u8-na-k-atp",
  "uniteId": "u8",
  "unitId": "u8",
  "engine": "squelette",
  "titre": "النقل الفعّال Na⁺/K⁺ وتوفّر ATP",
  "duree": "≈ 2 د",
  "ideeBac": "النقل الفعّال يتطلّب ATP مباشرةً ولا تكفي الغلوكوز وحدها.",
  "defi": {
    "id": "u8-na-k-atp",
    "uniteLabel": "الوحدة 8 · ATP جزيئة وساطة في التحولات الطاقوية",
    "unitId": "u8",
    "consigne": "قارن سرعة النقل الفعّال لشوارد Na⁺/K⁺ في وجود ATP وفي وجود الغلوكوز فقط.",
    "type": "barres",
    "courbe": [],
    "points": [],
    "ruptureAttendueId": "p-temoin",
    "tendanceAttendue": "baisse",
    "valeurDepartAttendue": "100",
    "valeurArriveeAttendue": "5",
    "uniteAttendue": "%",
    "choixValeurs": [
      "100",
      "5",
      "50",
      "0"
    ],
    "choixUnites": [
      "%",
      "و.إ"
    ],
    "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
    "sujetLabel": "سرعة النقل الفعّال Na⁺/K⁺ (%)",
    "domaines": [
      {
        "id": "temoin",
        "label": "وجود ATP (شاهد)",
        "labelCourt": "ATP (100)",
        "tendanceAttendue": "stable",
        "valeurAttendue": "100",
        "valeurDepartAttendue": "100",
        "valeurArriveeAttendue": "100"
      },
      {
        "id": "glucose",
        "label": "غلوكوز فقط دون ATP",
        "labelCourt": "غلوكوز فقط (5)",
        "tendanceAttendue": "baisse",
        "valeurAttendue": "5",
        "valeurDepartAttendue": "100",
        "valeurArriveeAttendue": "5"
      }
    ],
    "axeXLabel": "الحالة",
    "axeYLabel": "سرعة النقل الفعّال Na⁺/K⁺ (%)",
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
        "val": 5,
        "etiquette": "5"
      }
    ],
    "etiquettesX": [
      {
        "x": 18,
        "label": "وجود ATP"
      },
      {
        "x": 82,
        "label": "غلوكوز فقط"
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
        "texte": "النقل الفعّال لشوارد Na⁺/K⁺ يتطلّب ATP مباشرةً ولا يكفي الغلوكوز وحده.",
        "correct": true,
        "feedback": "استنتاج صحيح يبيّن شرط ATP."
      },
      {
        "texte": "نستنتج أنّ سرعة النقل تنخفض من 100% إلى 5% عند غياب ATP.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ الغلوكوز يثبّط مضخّة Na⁺/K⁺ في الغشاء.",
        "correct": false,
        "feedback": "تفسير خاطئ خارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u8-atp-muscle-effort",
  "uniteId": "u8",
  "unitId": "u8",
  "engine": "squelette",
  "titre": "استهلاك ATP مع شدّة الجهد العضلي",
  "duree": "≈ 2 د",
  "ideeBac": "كلما زاد النشاط الخلوي زاد استهلاك ATP.",
  "defi": {
    "id": "u8-atp-muscle-effort",
    "uniteLabel": "الوحدة 8 · ATP جزيئة وساطة في التحولات الطاقوية",
    "unitId": "u8",
    "consigne": "حلّل تطوّر نسبة ATP المستهلكة في عضلة بدلالة شدّة الجهد العضلي.",
    "type": "courbe",
    "courbe": [
      {
        "x": 4,
        "y": 15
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
        "y": 15,
        "label": "0"
      },
      {
        "id": "p1",
        "x": 50,
        "y": 55,
        "label": "50"
      },
      {
        "id": "p2",
        "x": 94,
        "y": 95,
        "label": "100"
      }
    ],
    "ruptureAttendueId": "p1",
    "tendanceAttendue": "hausse",
    "valeurDepartAttendue": "15",
    "valeurArriveeAttendue": "95",
    "uniteAttendue": "و.إ",
    "choixValeurs": [
      "15",
      "55",
      "95",
      "0"
    ],
    "choixUnites": [
      "و.إ",
      "%"
    ],
    "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
    "sujetLabel": "نسبة ATP المستهلكة (و.إ)",
    "domaines": [
      {
        "id": "avant",
        "label": "من شدّة 0 إلى 50",
        "labelCourt": "0–50",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "55",
        "valeurDepartAttendue": "15",
        "valeurArriveeAttendue": "55"
      },
      {
        "id": "apres",
        "label": "من شدّة 50 إلى 100",
        "labelCourt": "50–100",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "95",
        "valeurDepartAttendue": "55",
        "valeurArriveeAttendue": "95"
      }
    ],
    "axeXLabel": "شدّة الجهد العضلي (و.إ)",
    "axeYLabel": "نسبة ATP المستهلكة (و.إ)",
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
        "val": 15,
        "etiquette": "15"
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
        "label": "0"
      },
      {
        "x": 50,
        "label": "50"
      },
      {
        "x": 94,
        "label": "100"
      }
    ],
    "conclusions": [
      {
        "texte": "يزداد استهلاك ATP بارتفاع النشاط العضلي لتغطية الحاجة الطاقوية المتزايدة.",
        "correct": true,
        "feedback": "استنتاج صحيح يربط الاستهلاك بالنشاط."
      },
      {
        "texte": "نستنتج أنّ نسبة ATP المستهلكة ترتفع من 15 إلى 95 و.إ.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ العضلة تنتج ATP من البروتينات فقط أثناء الجهد.",
        "correct": false,
        "feedback": "تفسير خاطئ خارج المعطى وخارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u8-atp-hydrolyse-biosynthese",
  "uniteId": "u8",
  "unitId": "u8",
  "engine": "stylo",
  "titre": "إماهة ATP والبناء الحيوي للبروتين",
  "duree": "≈ 3 د",
  "ideeBac": "إماهة ATP تحرّر الطاقة اللازمة لتنشيط الأحماض الأمينية.",
  "defi": {
    "id": "u8-atp-hydrolyse-biosynthese",
    "uniteLabel": "الوحدة 8 · ATP جزيئة وساطة في التحولات الطاقوية",
    "unitId": "u8",
    "probleme": "كيف تسمح إماهة ATP باستمرار تركيب البروتين في الخلية؟",
    "docA": "وسط خلوي يحتوي ريبوزومات وأحماضًا أمينية: مع تثبيط تجديد ATP ← توقف دمج الأحماض الأمينية | بعد إضافة ATP ← استئناف الدمج فورًا.",
    "docB": "إماهة الرابطة الفوسفاتية لـ ATP إلى ADP + Pi تحرّر طاقة قدرها 30.5 kJ/mol تستعمل لتنشيط الأحماض الأمينية.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): دمج الأحماض الأمينية في وسط به ريبوزومات",
      "colonnes": ["حالة ATP", "دمج الأحماض الأمينية"],
      "lignes": [
        { "enteteAr": "تثبيط تجديد ATP", "cellules": ["غير متجدّد", "توقّف"] },
        { "enteteAr": "بعد إضافة ATP", "cellules": ["مضاف للوسط", "استئناف فورًا"], "accent": "alerte" }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "دمج الأحماض الأمينية يتوقّف عند نقص ATP ويستأنف فور توفره",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إماهة ATP تحرّر 30.5 kJ/mol اللازمة لتنشيط الأحماض الأمينية",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "قيمة الطاقة وآلية الإماهة تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "الأحماض الأمينية تندمج تلقائيًا دون حاجة إلى طاقة",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الدمج توقف عند تثبيط تجديد ATP."
          }
        ]
      },
      {
        "question": "ما الأثر الطاقوي المباشر الموضّح في (ب)؟",
        "choix": [
          {
            "texte": "تحرّر 30.5 kJ/mol من إماهة ATP يزوّد تنشيط الأحماض الأمينية بالطاقة",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "يستأنف تركيب البروتين بمجرد إضافة ATP",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الطاقوية (تحرير 30.5 kJ/mol للتنشيط)!"
          },
          {
            "texte": "تُخزَّن طاقة ATP في الروابط الببتيدية مباشرةً دون إماهة",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "الإماهة إلى ADP + Pi هي التي تحرّر الطاقة."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "إماهة ATP → ADP+Pi+30.5 kJ/mol ← تنشيط الأحماض الأمينية ← استئناف تركيب البروتين",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن جزيئة ATP ضرورية لاستمرار تركيب البروتين في الخلية.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون آلية الإماهة وقيمة الطاقة."
          },
          {
            "texte": "يتكوّن ATP من ADP + Pi فيستهلك الطاقة ويوقف البناء الحيوي للبروتين.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الإماهة تحرّر الطاقة والبناء يحتاجها."
          }
        ]
      }
    ]
  }
},
{
  "id": "u8-atp-synthase-commune",
  "uniteId": "u8",
  "unitId": "u8",
  "engine": "stylo",
  "titre": "تشابه تركيب ATP في الصانعة والميتوكوندري",
  "duree": "≈ 3 د",
  "ideeBac": "في العضيتين: سلسلة نواقل تضخ H⁺ وتدرّج بروتوني يشغّل ATP سنتاز.",
  "defi": {
    "id": "u8-atp-synthase-commune",
    "uniteLabel": "الوحدة 8 · ATP جزيئة وساطة في التحولات الطاقوية",
    "unitId": "u8",
    "probleme": "ما أوجه التشابه الوظيفي في تركيب ATP بين الصانعة الخضراء والميتوكوندري؟",
    "docA": "قياسات على غشاء التيلاكويد والغشاء الداخلي للميتوكوندري: كلتاهما تركّبان ATP بوجود فرق pH عبر غشاء غني بالبروتينات.",
    "docB": "في العضيتين توجد سلسلة نواقل إلكترونات تضخ H⁺ فتُنشئ تدرّجًا بروتونيًا يشغّل الكرية المذنّبة ATP سنتاز.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): مقارنة تركيب ATP عبر غشائي العضيتين",
      "colonnes": ["شرط فرق pH", "تركيب ATP"],
      "lignes": [
        { "enteteAr": "غشاء التيلاكويد", "cellules": ["وجود فرق pH عبر غشاء بروتيني", "يُركَّب ATP"] },
        { "enteteAr": "الغشاء الداخلي للميتوكوندري", "cellules": ["وجود فرق pH عبر غشاء بروتيني", "يُركَّب ATP"] }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "كلتا العضيتين تركّبان ATP وتعتمدان على فرق pH عبر غشاء غني بالبروتينات",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "سلسلة نواقل الإلكترونات تضخ H⁺ لتشغيل ATP سنتاز في العضيتين",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "آلية سلسلة النواقل وضخ H⁺ تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "تركيب ATP يحدث في الهيولى وليس في الأغشية الداخلية للعضيتين",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الشكل (أ) يربط التركيب بغشاء العضيتين."
          }
        ]
      },
      {
        "question": "ما الآلية المشتركة الموضّحة في (ب)؟",
        "choix": [
          {
            "texte": "ضخ H⁺ بسلسلة النواقل يُنشئ تدرّجًا بروتونيًا يحرّك ATP سنتاز في الغشائين",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "تتشابه العضيتان لأنّهما تركّبان ATP",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الآلية المشتركة (ضخ H⁺/التدرّج البروتوني)!"
          },
          {
            "texte": "تستعمل الميتوكوندري الضوء مباشرةً لضخ H⁺ مثل التيلاكويد",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "مصدر الطاقة مختلف؛ المشترك هو آلية التدرّج البروتوني."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "سلسلة نواقل تضخ H⁺ ← تدرّج بروتوني ← تدفّق H⁺ عبر ATP سنتاز ← تركيب ATP",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن الصانعة الخضراء والميتوكوندري تتشابهان في آلية تركيب ATP.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون ذكر الآلية المشتركة."
          },
          {
            "texte": "تستعمل العضيتان الطاقة الضوئية نفسها لضخ H⁺ عبر الغشاء الداخلي.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! مصدر الطاقة ليس ضوئيًا في الميتوكوندري."
          }
        ]
      }
    ]
  }
},
{
  "id": "u8-correcteur-atp-fonctions",
  "uniteId": "u8",
  "unitId": "u8",
  "engine": "texte_schema",
  "titre": "عين المصحّح: جزيئة ATP ووظائفها",
  "duree": "≈ 3 د",
  "ideeBac": "ATP وسيط طاقوي سريع التجدد وليس بروتينًا مخزَّنًا.",
  "defi": {
    "id": "u8-correcteur-atp-fonctions",
    "uniteLabel": "الوحدة 8 · ATP جزيئة وساطة في التحولات الطاقوية",
    "unitId": "u8",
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
        "texte": "تتكوّن جزيئة ATP من أدينوزين وثلاث مجموعات فوسفاتية.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "ATP بروتين يُخزَّن بكميات كبيرة في الخلية لاستعماله عند الحاجة.",
        "cout": 0.5,
        "explication": "خطأ علمي: ATP نيكليوتيد وسيط طاقوي لا يُخزَّن بكميات كبيرة بل يتجدّد باستمرار (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "تُحرَّر طاقة إماهة ATP لتغذية أنشطة خلوية كالحركة والنقل الفعّال.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "تستعمل العضلة الطاقة الضوئية مباشرةً لإحداث الانقباض العضلي.",
        "cout": 0.5,
        "explication": "خطأ علمي: الانقباض العضلي يستعمل طاقة إماهة ATP (تحويل كيميائي إلى ميكانيكي) لا الطاقة الضوئية مباشرة (−0.50 ن)"
      }
    ]
  }
},
{
  "id": "u8-correcteur-echanges-gaz-vegetal",
  "uniteId": "u8",
  "unitId": "u8",
  "engine": "texte_schema",
  "titre": "عين المصحّح: التبادل الغازي عند النبات",
  "duree": "≈ 3 د",
  "ideeBac": "النبات يتنفّس ليلًا ونهارًا ويقوم بالتركيب الضوئي نهارًا فقط.",
  "defi": {
    "id": "u8-correcteur-echanges-gaz-vegetal",
    "uniteLabel": "الوحدة 8 · ATP جزيئة وساطة في التحولات الطاقوية",
    "unitId": "u8",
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
        "texte": "في الضوء تقوم الخلية اليخضورية بالتركيب الضوئي فتأخذ CO₂ وتطرح O₂.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg2",
        "texte": "يتنفّس النبات ليلًا فقط ويتوقّف تنفّسه نهارًا أثناء التركيب الضوئي.",
        "cout": 0.5,
        "explication": "خطأ علمي: التنفّس مستمرّ ليلًا ونهارًا في الميتوكوندري؛ الذي يتوقّف ليلًا هو التركيب الضوئي (−0.50 ن)"
      },
      {
        "id": "seg3",
        "texte": "نهارًا تتعايش عمليتا التركيب الضوئي والتنفس في الخلية نفسها.",
        "cout": 0,
        "explication": "مقطع سليم."
      },
      {
        "id": "seg4",
        "texte": "تستهلك الصانعة الخضراء O₂ كركيزة أساسية لإنجاز التركيب الضوئي.",
        "cout": 0.5,
        "explication": "خطأ علمي: الركيزة الغازية للتركيب الضوئي هي CO₂ وO₂ ناتج عنه (من التحلّل الضوئي للماء) (−0.50 ن)"
      }
    ]
  }
}
];
