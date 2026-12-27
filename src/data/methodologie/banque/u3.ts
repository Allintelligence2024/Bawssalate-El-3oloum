import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U3: BanqueDefi[] = [
  {
    "id": "u3-temperature-vi",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "squelette",
    "titre": "تأثير الحرارة على Vi (منحنى قمة ↗↘)",
    "duree": "≈ 2 د",
    "ideeBac": "في «حلّل» منحنى الحرارة: قسّم قبل/بعد 37°C واستنتج الدرجة المثلى دون تفسير التخريب.",
    "defi": {
      "id": "u3-temperature-vi",
      "sanad": "يُعدّ الإنزيم وسيطًا حيويًا ذا طبيعة بروتينية يسرّع التفاعل الكيميائي، لكنّ فعاليته تتأثّر بالعوامل الفيزيائية للوسط. لدراسة تأثير الحرارة، قيس تغيّر السرعة الابتدائية لتفاعل إنزيمي عند درجات مختلفة.",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "consigne": "حلّل تطوّر السرعة الابتدائية Vi بدلالة درجة الحرارة.",
      "type": "double",
      "courbe": [
        {
          "x": 5,
          "y": 90
        },
        {
          "x": 45,
          "y": 10
        },
        {
          "x": 95,
          "y": 90
        }
      ],
      "points": [
        {
          "id": "p5",
          "x": 5,
          "y": 90,
          "label": "5°C"
        },
        {
          "id": "p37",
          "x": 45,
          "y": 10,
          "label": "37°C",
          "estRupture": true
        },
        {
          "id": "p60",
          "x": 95,
          "y": 90,
          "label": "60°C"
        }
      ],
      "ruptureAttendueId": "p37",
      "tendanceAttendue": "hausse",
      "valeurDepartAttendue": "10",
      "valeurArriveeAttendue": "0",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "10",
        "100",
        "0",
        "37"
      ],
      "choixUnites": [
        "و.إ",
        "°C",
        "%"
      ],
      "regleOr": "في «حلّل»: قسّم المجالين قبل/بعد الدرجة المثلى واستنتج دون تفسير آلية التخريب.",
      "sujetLabel": "السرعة الابتدائية Vi",
      "domaines": [
        {
          "id": "p5",
          "label": "5°C",
          "labelCourt": "5°C",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "10",
          "valeurDepartAttendue": "10",
          "valeurArriveeAttendue": "10"
        },
        {
          "id": "p37",
          "label": "37°C",
          "labelCourt": "37°C",
          "tendanceAttendue": "stable",
          "valeurAttendue": "100",
          "valeurDepartAttendue": "10",
          "valeurArriveeAttendue": "100"
        },
        {
          "id": "p60",
          "label": "60°C",
          "labelCourt": "60°C",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "0",
          "valeurDepartAttendue": "100",
          "valeurArriveeAttendue": "0"
        }
      ],
      "axeXLabel": "درجة الحرارة (°C)",
      "axeYLabel": "السرعة الابتدائية Vi (و.إ)",
      "courbeValeurs": [
        {
          "x": 4,
          "val": 10,
          "etiquette": "10"
        },
        {
          "x": 45,
          "val": 100,
          "etiquette": "100"
        },
        {
          "x": 96,
          "val": 0,
          "etiquette": "0"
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
          "label": "5°C"
        },
        {
          "x": 45,
          "label": "37°C"
        },
        {
          "x": 96,
          "label": "60°C"
        }
      ],
      "tendancesChoix": [
        {
          "id": "stable",
          "label": "ثبات عند 100"
        },
        {
          "id": "pic",
          "label": "تزايد ثمّ تناقص حتى الانعدام ↗↘"
        },
        {
          "id": "baisseContinue",
          "label": "تناقص مستمرّ حتى الانعدام ↘"
        }
      ],
      "conclusions": [
        {
          "texte": "يتأثّر النشاط الإنزيمي بدرجة الحرارة ويبلغ أقصاه عند درجة حرارة مثلى تساوي 37°C.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ Vi ارتفعت من 10 إلى 100 ثمّ انخفضت إلى 0.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ الحرارة العالية تكسّر الروابط الهيدروجينية وتخرّب البنية الفراغية للموقع الفعّال.",
          "correct": false,
          "feedback": "تخريب الروابط تفسير جميل لكنّه خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u3-inhibiteur-competitif",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "stylo",
    "titre": "المثبّط التنافسي وتركيز الركيزة [S]",
    "duree": "≈ 2 د",
    "ideeBac": "بلوغ نفس Vmax رغم وجود المثبّط = مثبّط تنافسي (عكوسي) يتنافس مع S على الموقع الفعّال.",
    "defi": {
      "id": "u3-inhibiteur-competitif",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "probleme": "كيف يُلغي رفع تركيز الركيزة [S] تأثير المثبّط (M) على سرعة التفاعل الإنزيمي؟",
      "docA": "عند [S] منخفض: Vi = 80 و.إ (شاهد) مقابل 25 و.إ (مع المثبّط M) | عند [S] مرتفع جدًا: Vi = 100 و.إ في الحالتين (تبلغ Vmax).",
      "docB": "يُظهر النموذج الجزيئي تشابهًا بنيويًا بين المثبّط M وجزء من الركيزة S، ما يسمح له بالارتباط عكوسيًّا بالموقع الفعّال للإنزيم.",
      "visuel": {
        "kind": "courbe",
        "titreAr": "الوثيقة (أ): السرعة Vi بدلالة تركيز الركيزة [S] بوجود (M)",
        "axeX": { "labelAr": "تركيز الركيزة [S]", "unite": "و.إ", "min": 0, "max": 100, "ticks": [0, 25, 50, 75, 100] },
        "axeY": { "labelAr": "السرعة Vi", "unite": "و.إ", "min": 0, "max": 120, "ticks": [0, 25, 50, 80, 100] },
        "baselineY": { "y": 100, "labelCourt": "Vmax = 100" },
        "series": [
          { "id": "temoin", "labelAr": "شاهد", "couleur": "bleu", "points": [[0, 0], [20, 80], [45, 92], [75, 98], [100, 100]] },
          { "id": "avec-m", "labelAr": "مع المثبّط M", "couleur": "ambre", "style": "pointille", "points": [[0, 0], [20, 25], [45, 58], [75, 86], [100, 100]] }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "المثبّط M يخفض سرعة التفاعل عند التراكيز المنخفضة للركيزة ويزول تأثيره عند رفع [S]",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "المثبّط M يملك تشابهًا بنيويًا مع الركيزة S ويحتلّ الموقع الفعّال",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "التشابه البنيوي وارتباط الموقع الفعّال يظهران في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "المثبّط M يخرّب الإنزيم نهائيًا مهما كان تركيز الركيزة",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! عند [S] مرتفع جدًا بلغت Vi القيمة 100 و.إ في الحالتين."
            }
          ]
        },
        {
          "question": "ما النتيجة الجزيئية المباشرة لهذا التشابه البنيوي؟",
          "choix": [
            {
              "texte": "تحدث منافسة بين M وS على الموقع الفعّال، وعند وفرة S ترتفع احتمالية ارتباطها وتشكّل المعقّدات ES",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "ترتفع السرعة إلى Vmax بمجرّد إضافة الركيزة",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق المنافسة على الموقع الفعّال وتشكّل المعقّد ES (0.75 ن)!"
            },
            {
              "texte": "يرتبط المثبّط M بموقع خارج الموقع الفعّال فيغيّر بنية الإنزيم نهائيًا",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "هذا يصف تثبيطًا لا تنافسيًا؛ الشكل (ب) يثبت الارتباط بالموقع الفعّال."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "بسبب التشابه البنيوي، ينافس M الركيزة على الموقع الفعّال؛ لكنّ رفع [S] يرجّح ارتباط الركيزة وتشكّل المعقّدات ES فتستعيد التفاعل سرعته الأعظمية Vmax.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن سرعة التفاعل الإنزيمي تبلغ 100 و.إ في وجود المثبّط M وفي غيابه عند تراكيز الركيزة العالية.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا يكرر نتيجة الشكل (أ) دون شرح المنافسة على الموقع الفعّال."
            },
            {
              "texte": "زيادة تركيز الركيزة [S] تؤدّي إلى تدمير جزيئات المثبّط M كيميائيًا داخل الوسط.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! المثبّط لم يُدمَّر؛ المنافسة فقط رجّحت ارتباط الركيزة."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u3-vi-substrat-vmax",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "poches",
    "titre": "منحنى Vi بدلالة [S] وثبات Vmax",
    "duree": "≈ 2 د",
    "ideeBac": "تحليل القيم ثمّ تفسير الثبات بتشبّع المواقع الفعّالة عند Vmax.",
    "defi": {
      "id": "u3-vi-substrat-vmax",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "unitId": "u3",
      "consigneJetons": [
        "حلّل",
        "منحنى",
        "تغيّر",
        "السرعة",
        "الابتدائية",
        "(Vi)",
        "بدلالة",
        "تركيز",
        "الركيزة",
        "[S]،",
        "ثمّ",
        "فسّر",
        "ثبات",
        "السرعة",
        "عند",
        "القيمة",
        "الأعظمية",
        "Vmax."
      ],
      "requiredTokens": [
        "حلّل منحنى تغيّر السرعة الابتدائية (Vi) بدلالة تركيز الركيزة [S]،",
        "فسّر ثبات السرعة عند القيمة الأعظمية Vmax."
      ],
      "optionalContextTokens": [],
      "blocs": [
        {
          "id": "b1",
          "label": "قراءة قيم Vi بدلالة [S] دون تفسير بعد",
          "obligatoire": true
        },
        {
          "id": "b2",
          "label": "تفسير الثبات: تشبّع المواقع الفعّالة عند Vmax",
          "obligatoire": true
        }
      ],
      "amorces": [
        {
          "texte": "حلّل منحنى تغيّر السرعة الابتدائية…",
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
            "id": "analyser",
            "labelAr": "الفعل الإجرائي «حلّل»",
            "planStepAr": "قراءة قيم Vi بدلالة [S] دون تفسير بعد",
            "tokenIds": [
              "حلّل"
            ]
          },
          {
            "id": "expliquer",
            "labelAr": "الفعل الإجرائي «فسّر»",
            "planStepAr": "تفسير الثبات: تشبّع المواقع الفعّالة عند Vmax",
            "tokenIds": [
              "فسّر"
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
          "texte": "حلّل منحنى تغيّر السرعة الابتدائية (Vi) بدلالة تركيز الركيزة [S]،",
          "type": "trigger",
          "plan": "قراءة قيم Vi بدلالة [S] دون تفسير بعد"
        },
        {
          "id": "s2",
          "texte": " ثمّ ",
          "type": "plain"
        },
        {
          "id": "s3",
          "texte": "فسّر ثبات السرعة عند القيمة الأعظمية Vmax.",
          "type": "trigger",
          "plan": "تفسير الثبات: تشبّع المواقع الفعّالة عند Vmax"
        }
      ],
      "copiePiegee": "تتشبّع المواقع الفعّالة للإنزيم بجزيئات الركيزة فلا يعود لزيادة تركيزها أيّ أثر في السرعة الابتدائية.",
      "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
      "choixPiege": [
        {
          "id": "c1",
          "texte": "يخسر نقاطًا — فسّر التشبع مباشرةً دون تحليل قيم Vi بدلالة [S] أولًا",
          "correct": true
        },
        {
          "id": "c2",
          "texte": "يأخذ العلامة كاملة لأنّه بيّن أنّ تشبّع المواقع الفعّالة يثبّت السرعة عند Vmax",
          "correct": false,
          "feedback": "فسّر الثبات وأغفل قراءة قيم المنحنى كما طلب «حلّل»."
        },
        {
          "id": "c3",
          "texte": "ينال العلامة كاملة لأنّ السرعة الابتدائية تتزايد مع تركيز الركيزة بلا حدود",
          "correct": false,
          "feedback": "التزايد يتوقّف عند Vmax والتعليمة طلبت تفسير ذلك."
        }
      ],
      "feedbackPiege": "فسّرتَ التشبع مباشرةً دون تحليل قيم المنحنى أولًا ودون فصل التحليل عن التفسير."
    }
  },
  {
    "id": "u3-temperature-4-60",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "poches",
    "titre": "مقارنة تأثير 4°C و60°C على نشاط الإنزيم",
    "duree": "≈ 2 د",
    "ideeBac": "البرد يبطئ عكسيًا والحرارة تخرّب البنية الفراغية غير عكوسًا.",
    "defi": {
      "id": "u3-temperature-4-60",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "unitId": "u3",
      "consigneJetons": [
        "قارن",
        "بين",
        "تأثير",
        "الحرارة",
        "المنخفضة",
        "(4°C)",
        "والحرارة",
        "المرتفعة",
        "(60°C)",
        "على",
        "نشاط",
        "الإنزيم،",
        "ثمّ",
        "استنتج",
        "طبيعة",
        "التأثير",
        "في",
        "كلّ",
        "حالة."
      ],
      "requiredTokens": [
        "قارن بين تأثير الحرارة المنخفضة (4°C) والحرارة المرتفعة (60°C) على نشاط الإنزيم،",
        "استنتج طبيعة التأثير في كلّ حالة."
      ],
      "optionalContextTokens": [],
      "blocs": [
        {
          "id": "b1",
          "label": "مقارنة مباشرة بين منحنيي 4°C و60°C",
          "obligatoire": true
        },
        {
          "id": "b2",
          "label": "استنتاج: تباطؤ عكوس عند البرد وتخريب غير عكوس عند الحرارة",
          "obligatoire": true
        }
      ],
      "amorces": [
        {
          "texte": "قارن بين تأثير الحرارة المنخفضة…",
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
            "id": "comparer",
            "labelAr": "الفعل الإجرائي «قارن»",
            "planStepAr": "مقارنة مباشرة بين منحنيي 4°C و60°C",
            "tokenIds": [
              "قارن"
            ]
          },
          {
            "id": "conclure",
            "labelAr": "الفعل الإجرائي «استنتج»",
            "planStepAr": "استنتاج: تباطؤ عكوس عند البرد وتخريب غير عكوس عند الحرارة",
            "tokenIds": [
              "استنتج"
            ]
          }
        ],
        "toleratedTokenIds": [
          "ثمّ",
          "بين"
        ]
      },
      "segments": [
        {
          "id": "s1",
          "texte": "قارن بين تأثير الحرارة المنخفضة (4°C) والحرارة المرتفعة (60°C) على نشاط الإنزيم،",
          "type": "trigger",
          "plan": "مقارنة مباشرة بين منحنيي 4°C و60°C"
        },
        {
          "id": "s2",
          "texte": " ثمّ ",
          "type": "plain"
        },
        {
          "id": "s3",
          "texte": "استنتج طبيعة التأثير في كلّ حالة.",
          "type": "trigger",
          "plan": "استنتاج: تباطؤ عكوس عند البرد وتخريب غير عكوس عند الحرارة"
        }
      ],
      "copiePiegee": "عند 4°C يتباطأ نشاط الإنزيم كثيرًا، وعند 60°C تتخرب بنيته الفراغية فيزول نشاطه نهائيًا.",
      "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
      "choixPiege": [
        {
          "id": "c1",
          "texte": "يخسر نقاطًا — وصف كلّ حرارة منفصلة دون مقارنة ولا تمييز عكوس/غير عكوس",
          "correct": true
        },
        {
          "id": "c2",
          "texte": "يأخذ العلامة كاملة لأنّه قارن بين الحرارتين وميّز التباطؤ العكوس من التخريب",
          "correct": false,
          "feedback": "قارن فعلًا لكنّه لم يستنتج طبيعة التأثير في كلّ حالة."
        },
        {
          "id": "c3",
          "texte": "ينال النقطة كاملة لأنّ الإنزيم يفقد نشاطه عند البرد والحرارة معًا بالتساوي",
          "correct": false,
          "feedback": "التساوي ينفي الفرق الجوهري الذي طلبته المقارنة."
        }
      ],
      "feedbackPiege": "وصفتَ كلّ منحنى على حدة دون مقارنة مباشرة ودون تمييز العكوس من غير العكوس."
    }
  },
  {
    "id": "u3-trypsine-ph-pic",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "squelette",
    "titre": "تأثير pH الوسط على سرعة التربسين (قمة عند pH=8)",
    "duree": "≈ 2 د",
    "ideeBac": "قمة النشاط عند pH الأمثل 8 ثمّ انخفاض حادّ نحو الحمضي والقاعدي.",
    "defi": {
      "id": "u3-trypsine-ph-pic",
      "sanad": "يحتوي الموقع الفعّال للإنزيم على أحماض أمينية ذات جذور قابلة للتأيّن حسب حموضة الوسط. لتحديد الشروط المثلى لعمل إنزيم التربسين، قيست سرعته الابتدائية عبر مجال واسع من قيم pH.",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "unitId": "u3",
      "consigne": "حلّل تغيّر السرعة الابتدائية للتربسين بدلالة pH الوسط.",
      "type": "double",
      "courbe": [
        {
          "x": 6,
          "y": 5
        },
        {
          "x": 50,
          "y": 95
        },
        {
          "x": 94,
          "y": 0
        }
      ],
      "points": [
        {
          "id": "p0",
          "x": 6,
          "y": 5,
          "label": "pH 4"
        },
        {
          "id": "p1",
          "x": 50,
          "y": 95,
          "label": "pH 8"
        },
        {
          "id": "p2",
          "x": 94,
          "y": 0,
          "label": "pH 12"
        }
      ],
      "ruptureAttendueId": "p8",
      "tendanceAttendue": "hausse",
      "valeurDepartAttendue": "5",
      "valeurArriveeAttendue": "0",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "5",
        "95",
        "0",
        "0"
      ],
      "choixUnites": [
        "و.إ",
        "%"
      ],
      "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
      "sujetLabel": "السرعة الابتدائية Vi (و.إ)",
      "domaines": [
        {
          "id": "p4",
          "label": "من pH 4 إلى pH 8",
          "labelCourt": "pH 4→8",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "95",
          "valeurDepartAttendue": "5",
          "valeurArriveeAttendue": "95"
        },
        {
          "id": "p8",
          "label": "قمة النشاط عند pH = 8",
          "labelCourt": "pH 8",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "95",
          "valeurDepartAttendue": "5",
          "valeurArriveeAttendue": "95"
        },
        {
          "id": "p12",
          "label": "من pH 8 إلى pH 12",
          "labelCourt": "pH 8→12",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "0",
          "valeurDepartAttendue": "95",
          "valeurArriveeAttendue": "0"
        }
      ],
      "axeXLabel": "pH الوسط",
      "axeYLabel": "السرعة الابتدائية Vi (و.إ)",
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
          "x": 6,
          "val": 5,
          "etiquette": "5"
        },
        {
          "x": 50,
          "val": 95,
          "etiquette": "95"
        },
        {
          "x": 94,
          "val": 0,
          "etiquette": "0"
        }
      ],
      "etiquettesX": [
        {
          "x": 6,
          "label": "pH 4"
        },
        {
          "x": 50,
          "label": "pH 8"
        },
        {
          "x": 94,
          "label": "pH 12"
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
          "texte": "يبلغ نشاط التربسين ذروته عند pH = 8 ثمّ ينحدر نحو الطرفين الحامضي والقاعدي.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ السرعة الابتدائية عند pH = 8 تساوي 95 و.إ مقابل 5 و.إ.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ pH = 8 يقطع الروابط الببتيدية في سلسلة التربسين الأولية.",
          "correct": false,
          "feedback": "قطع الببتيدية تفسير خاطئ خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u3-inhibiteur-noncompetitif",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "stylo",
    "titre": "المثبّط غير التنافسي وانخفاض Vmax",
    "duree": "≈ 3 د",
    "ideeBac": "ارتباط خارج الموقع الفعّال يغيّر شكله فينخفض Vmax دون منع تثبّت S.",
    "defi": {
      "id": "u3-inhibiteur-noncompetitif",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "unitId": "u3",
      "probleme": "لماذا تبقى السرعة منخفضة حتى عند تراكيز عالية جدًا من الركيزة بوجود المثبّط؟",
      "docA": "بدون مثبّط: Vmax = 100 و.إ | مع المثبّط غير التنافسي: Vmax = 40 و.إ حتى عند [S] مرتفعة جدًا.",
      "docB": "يرتبط المثبّط بموقع خارج الموقع الفعّال فيغيّر شكل موقع التحفيز، دون أن يمنع تثبّت الركيزة S.",
      "visuel": {
        "kind": "courbe",
        "titreAr": "الوثيقة (أ): السرعة Vi بدلالة تركيز الركيزة [S] بوجود المثبّط",
        "axeX": { "labelAr": "تركيز الركيزة [S]", "unite": "و.إ", "min": 0, "max": 100, "ticks": [0, 25, 50, 75, 100] },
        "axeY": { "labelAr": "السرعة Vi", "unite": "و.إ", "min": 0, "max": 120, "ticks": [0, 40, 80, 100] },
        "baselineY": { "y": 100, "labelCourt": "Vmax = 100" },
        "series": [
          { "id": "temoin", "labelAr": "بدون مثبّط", "couleur": "bleu", "points": [[0, 0], [15, 55], [35, 82], [65, 96], [100, 100]] },
          { "id": "avec-m", "labelAr": "مع المثبّط", "couleur": "rose", "style": "pointille", "points": [[0, 0], [15, 22], [35, 33], [65, 38], [100, 40]] }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "مع المثبّط تنخفض Vmax إلى 40 و.إ حتى عند تراكيز ركيزة مرتفعة جدًا",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يرتبط المثبّط خارج الموقع الفعّال فيغيّر شكل موقع التحفيز",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "موقع الارتباط يظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "المثبّط يمنع تثبّت الركيزة S على الموقع الفعّال للإنزيم",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! التثبّت بقي ممكنًا والخلل في Vmax."
            }
          ]
        },
        {
          "question": "ما الأثر الجزيئي المباشر لارتباط المثبّط؟",
          "choix": [
            {
              "texte": "تغيّر شكل موقع التحفيز يضعف تحفيز الركيزة المثبّتة فتنخفض السرعة القصوى",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "تنخفض السرعة مباشرةً عند إضافة أيّ مثبّط للإنزيم",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق الحلقة الجزيئية (تغيّر موقع التحفيز)!"
            },
            {
              "texte": "ينافس المثبّطُ الركيزةَ على الدخول إلى الموقع الفعّال نفسه",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "المنافسة على الموقع الفعّال تخصّ النمط التنافسي."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "ارتباط خارج الموقع الفعّال ← تغيّر شكل موقع التحفيز ← Vmax 40 و.إ رغم فرط [S]",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن Vmax تساوي 40 و.إ بوجود المثبّط غير التنافسي في الوسط التجريبي.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "تكرار لنتيجة (أ) دون آلية تغيّر موقع التحفيز."
            },
            {
              "texte": "منع المثبّط تثبّتَ S فبقيت المواقع الفعّالة فارغة مهما ارتفع تركيزها.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! التثبّت ممكن والخلل في التحفيز نفسه."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u3-mutation-site-catalytique",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "stylo",
    "titre": "طفرة موقع التحفيز مع سلامة موقع التثبيت",
    "duree": "≈ 3 د",
    "ideeBac": "ES طبيعي لكن P معدوم = الخلل في موقع التحفيز لا في موقع التثبيت.",
    "defi": {
      "id": "u3-mutation-site-catalytique",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "unitId": "u3",
      "probleme": "لماذا يتشكّل معقّد ES بشكل عادي بينما سرعة ظهور الناتج P تساوي صفرًا؟",
      "docA": "إنزيم طبيعي: ES يتشكّل بسرعة · P يظهر بسرعة قصوى | إنزيم مطفّر: ES يتشكّل بسرعة · P لا يظهر (0).",
      "docB": "الطفرة مسّت حمضًا أمينيًا في موقع التحفيز من الموقع الفعّال، وموقع التثبيت بقي سليمًا تمامًا.",
      "visuel": {
        "kind": "tableau",
        "titreAr": "الوثيقة (أ): مقارنة تشكّل المعقّد ES وظهور الناتج P",
        "colonnes": ["إنزيم طبيعي", "إنزيم مطفّر"],
        "lignes": [
          { "enteteAr": "تشكّل المعقّد ES", "cellules": ["يتشكّل بسرعة", "يتشكّل بسرعة"] },
          { "enteteAr": "ظهور الناتج P", "cellules": ["بسرعة قصوى", "لا يظهر (0)"], "accent": "alerte" }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "المعقّد ES يتشكّل عاديًا في الحالتين لكنّ ظهور P ينعدم عند المطفّر",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "الطفرة في موقع التحفيز دون موقع التثبيت للإنزيم",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "موضع الطفرة الدقيق يظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "الطفرة منعت تثبّت الركيزة S على الموقع الفعّال للإنزيم",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! ES تشكّل بسرعة طبيعية عند المطفّر."
            }
          ]
        },
        {
          "question": "ما الخلل الجزيئي المباشر الموضّح في (ب)؟",
          "choix": [
            {
              "texte": "تعطّل حمض أميني في موقع التحفيز يمنع تحفيز الركيزة المثبّتة إلى P",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يختفي الإنزيم المطفّر مباشرةً فلا يظهر أيّ ناتج P",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق الحلقة الجزيئية (تعطّل التحفيز)!"
            },
            {
              "texte": "غيّرَت الطفرةُ شكلَ موقع التثبيت فلم تعد S تلائمه",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "موقع التثبيت سليم والخلل في موقع التحفيز."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "طفرة موقع التحفيز مع موقع تثبيت سليم ← ES عادي بلا تحفيز ← سرعة P تساوي 0",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن سرعة ظهور الناتج P تساوي صفرًا عند الإنزيم المطفّر المختبر.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "تكرار لنتيجة (أ) دون تحديد موقع الطفرة."
            },
            {
              "texte": "عجزت الركيزة عن التثبّت فلم يتشكّل المعقّد ES في أيّ حالة تجريبية.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! ES تشكّل بسرعة طبيعية عند المطفّر."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u3-correcteur-ph-temperature",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "texte_schema",
    "titre": "عين المصحّح: تأثير pH والحرارة على الإنزيم",
    "duree": "≈ 3 د",
    "ideeBac": "البرد يبطئ عكسيًا وpH يمسّ الشاردية لا الببتيدية.",
    "defi": {
      "id": "u3-correcteur-ph-temperature",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "unitId": "u3",
      "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
      "type": "correcteur",
      "regleOr": "المصحّح الرسمي: خطآن منهجيان/علميان (−0.50 ن لكلّ منهما).",
      "etapes": [],
      "segmentsCopie": [
        {
          "id": "seg1",
          "texte": "عند 37°C يعمل الإنزيم بسرعته القصوى المعتادة في شروط الجسم.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg2",
          "texte": "يُدمّر البرد عند 4°C بنية الإنزيم الفراغية نهائيًا فلا يعود نشاطه أبدًا.",
          "cout": 0.5,
          "explication": "خطأ علمي: عند 4°C يتباطأ النشاط عكسيًا (تقلّ الاصطدامات) وتعود البنية عند الدفء، لا تدمير نهائي (−0.50 ن)"
        },
        {
          "id": "seg3",
          "texte": "كلّ إنزيمٍ له pH أمثل يختلف باختلاف طبيعته وموقعه الخلوي.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg4",
          "texte": "يُغيّر pH الوسط الروابط الببتيدية في السلسلة الأولية للإنزيم.",
          "cout": 0.5,
          "explication": "خطأ علمي: تغيّر pH يمسّ الروابط الشاردية والهيدروجينية عبر تأيّن الجذور، لا الروابط الببتيدية (−0.50 ن)"
        },
        {
          "id": "seg5",
          "texte": "عند مغادرة pH الأمثل تنخفض السرعة الابتدائية تدريجيًا.",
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
    "id": "u3-correcteur-integration-induite",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "texte_schema",
    "titre": "عين المصحّح: التكامل المحفّز والتخصص المزدوج",
    "duree": "≈ 3 د",
    "ideeBac": "الموقع الفعّال مرن محفّزًا والإنزيم وسيط لا يُستهلك.",
    "defi": {
      "id": "u3-correcteur-integration-induite",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "unitId": "u3",
      "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
      "type": "correcteur",
      "regleOr": "المصحّح الرسمي: خطآن منهجيان/علميان (−0.50 ن لكلّ منهما).",
      "etapes": [],
      "segmentsCopie": [
        {
          "id": "seg1",
          "texte": "يتثبّت موقع التثبيت على الركيزة بتكامل بنيوي بينهما.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg2",
          "texte": "الموقع الفعّال صلبٌ تمامًا كالقفل والمفتاح ولا يتغيّر شكله أثناء التفاعل.",
          "cout": 0.5,
          "explication": "خطأ علمي: التكامل محفّز — يتعدّل شكل الموقع الفعّال طفيفًا ليلائم الركيزة عند التثبّت (−0.50 ن)"
        },
        {
          "id": "seg3",
          "texte": "يتحرّر الناتج P من المعقّد ES بعد اكتمال التفاعل المحفّز.",
          "cout": 0,
          "explication": "مقطع سليم."
        },
        {
          "id": "seg4",
          "texte": "يُستهلك الإنزيم في نهاية كلّ تفاعل فتختفي جزيئاته من الوسط.",
          "cout": 0.5,
          "explication": "خطأ علمي: الإنزيم وسيط حيوي لا يُستهلك ويستعاد ببنيته الأصلية بعد تحرير الناتج (−0.50 ن)"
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
    "id": "u3-concentration-enzyme-vi",
    "uniteId": "u3",
    "unitId": "u3",
    "engine": "squelette",
    "titre": "تركيز الإنزيم وأثره في السرعة الابتدائية",
    "duree": "≈ 2 د",
    "ideeBac": "زيادة عدد جزيئات الإنزيم تزيد المواقع الفعّالة فتسرّع التفاعل تناسبيًا.",
    "defi": {
      "id": "u3-concentration-enzyme-vi",
      "sanad": "تخضع حركية التفاعل الإنزيمي لتصادم جزيئات الإنزيم مع الركيزة لتشكيل معقّد إنزيم–ركيزة. لتحديد أثر توفّر الجزيئات التحفيزية، قورنت السرعة الابتدائية عند تركيزين مختلفين من الإنزيم مع تثبيت الركيزة.",
      "uniteLabel": "الوحدة 3 · النشاط الإنزيمي للبروتينات",
      "unitId": "u3",
      "consigne": "قارن السرعة الابتدائية عند تركيزين مختلفين من الإنزيم باعتماد الركيزة ذاتها.",
      "type": "barres",
      "courbe": [],
      "points": [],
      "ruptureAttendueId": "p-temoin",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "20",
      "valeurArriveeAttendue": "60",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "20",
        "60",
        "40",
        "100"
      ],
      "choixUnites": [
        "و.إ",
        "%",
        "mV"
      ],
      "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
      "sujetLabel": "السرعة الابتدائية Vi (و.إ)",
      "domaines": [
        {
          "id": "faible",
          "label": "تركيز إنزيم منخفض 0.2%",
          "labelCourt": "منخفض (20)",
          "tendanceAttendue": "stable",
          "valeurAttendue": "20",
          "valeurDepartAttendue": "20",
          "valeurArriveeAttendue": "20"
        },
        {
          "id": "forte",
          "label": "تركيز إنزيم مرتفع 0.6%",
          "labelCourt": "مرتفع (60)",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "60",
          "valeurDepartAttendue": "20",
          "valeurArriveeAttendue": "60"
        }
      ],
      "axeXLabel": "الحالة",
      "axeYLabel": "السرعة الابتدائية Vi (و.إ)",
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
          "val": 20,
          "etiquette": "20"
        },
        {
          "x": 82,
          "val": 60,
          "etiquette": "60"
        }
      ],
      "etiquettesX": [
        {
          "x": 18,
          "label": "[E] = 0.2%"
        },
        {
          "x": 82,
          "label": "[E] = 0.6%"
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
          "texte": "كلّما ازداد تركيز الإنزيم ازداد عدد المواقع الفعّالة فتسرّع التفاعل.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ السرعة الابتدائية ترتفع من 20 إلى 60 و.إ بين الشرطين.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ الإنزيم الإضافي يغيّر طبيعة الركيزة فتتحوّل أسرع.",
          "correct": false,
          "feedback": "تغيّر الركيزة تفسير خاطئ خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  }
];
