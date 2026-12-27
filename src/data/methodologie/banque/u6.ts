import type { BanqueDefi } from '../banqueUnitesMethodo';

export const BANQUE_U6: BanqueDefi[] = [
  {
    "id": "u6-co2-absence-o2",
    "uniteId": "u6",
    "unitId": "u6",
    "engine": "squelette",
    "titre": "أثر غياب CO₂ على انطلاق O₂",
    "duree": "≈ 2 د",
    "ideeBac": "انطلاق O₂ يتوقّف في غياب CO₂ رغم الضوء ← دليل على تكامل المرحلتين الكيموضوئية والكيموحيوية.",
    "defi": {
      "id": "u6-co2-absence-o2",
      "sanad": "يربط التركيب الضوئي بين تفاعلات المرحلة الكيموضوئية التي تحرّر O₂ وتفاعلات المرحلة الكيموحيوية التي تثبّت CO₂. لدراسة هذا التكامل، قيس حجم O₂ المنطلق عند تغيير توفّر CO₂ في الوسط.",
      "uniteLabel": "الوحدة 6 · التركيب الضوئي",
      "consigne": "حلّل تطوّر حجم O₂ المنطلق حسب شروط الوسط.",
      "type": "barres",
      "courbe": [],
      "points": [],
      "ruptureAttendueId": "p-temoin",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "95",
      "valeurArriveeAttendue": "10",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "95",
        "10",
        "50",
        "0"
      ],
      "choixUnites": [
        "و.إ",
        "%",
        "mV"
      ],
      "regleOr": "الأعمدة = مقارنة بالشاهد (لا زمن).",
      "sujetLabel": "حجم O₂ المنطلق",
      "domaines": [
        {
          "id": "temoin",
          "label": "شاهد بوجود CO₂ (ضوء)",
          "labelCourt": "شاهد بوجود CO₂ (95)",
          "tendanceAttendue": "stable",
          "valeurAttendue": "95",
          "valeurDepartAttendue": "95",
          "valeurArriveeAttendue": "95"
        },
        {
          "id": "sansco2",
          "label": "وسط خالٍ من CO₂ (ضوء)",
          "labelCourt": "وسط خالٍ من CO₂ (10)",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "10",
          "valeurDepartAttendue": "95",
          "valeurArriveeAttendue": "10"
        }
      ],
      "axeXLabel": "شرط الوسط",
      "axeYLabel": "حجم O₂ المنطلق (و.إ)",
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
          "val": 95,
          "etiquette": "95"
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
          "label": "شاهد + CO₂"
        },
        {
          "x": 82,
          "label": "خالٍ من CO₂"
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
          "texte": "استمرار المرحلة الكيموضوئية (انطلاق O₂) يتطلّب وجود CO₂ في الوسط.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ حجم O₂ يساوي 10 و.إ بدل 95 و.إ.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ غياب CO₂ يمنع تجديد NADP⁺ وADP في حلقة كالفن.",
          "correct": false,
          "feedback": "آلية التجديد تفسير خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  },
  {
    "id": "u6-couplage-nadp",
    "uniteId": "u6",
    "unitId": "u6",
    "engine": "stylo",
    "titre": "لماذا يوقف غياب CO₂ المرحلة الكيموضوئية؟",
    "duree": "≈ 2 د",
    "ideeBac": "المرحلة الكيموضوئية تُنتج (ATP + NADPH, H⁺) وحلقة كالفن تُعيد تجديد (ADP, Pi + NADP⁺).",
    "defi": {
      "id": "u6-couplage-nadp",
      "uniteLabel": "الوحدة 6 · التركيب الضوئي",
      "probleme": "كيف يؤدّي غياب CO₂ إلى توقّف انطلاق O₂ رغم توفّر الضوء والماء؟",
      "docA": "في غياب CO₂ وتحت الضوء: يستمرّ انطلاق O₂ لبضع دقائق فقط ثمّ يتوقّف تمامًا، ويُستأنف فور إعادة ضخّ CO₂.",
      "docB": "تستهلك حلقة كالفن (تثبيت CO₂) جزيئات ATP وNADPH, H⁺ الناتجة عن التيلاكويد، وتحرّر ADP, Pi وNADP⁺ الضرورية كمستقبلات ومواد تفاعل للمرحلة الكيموضوئية.",
      "visuel": {
        "kind": "tableau",
        "titreAr": "الوثيقة (أ): انطلاق O₂ تحت الضوء بدلالة توفّر CO₂",
        "colonnes": ["حالة CO₂", "انطلاق O₂"],
        "lignes": [
          { "enteteAr": "غياب CO₂", "cellules": ["غير متوفّر", "يستمرّ لبضع دقائق ثمّ يتوقّف"] },
          { "enteteAr": "إعادة ضخّ CO₂", "cellules": ["متوفّر مجدّدًا", "يُستأنف فورًا"], "accent": "alerte" }
        ]
      },
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "تتوقّف المرحلة الكيموضوئية مؤقّتًا في غياب CO₂ وتُستأنف بوجوده",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "غياب CO₂ يمنع تجديد NADP⁺ وADP, Pi في الحشوة",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "آلية التجديد تظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "الضوء وحده كافٍ لاستمرار انطلاق O₂ إلى ما لا نهاية",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! الشكل (أ) يثبت توقّف انطلاق O₂ بعد دقائق في غياب CO₂."
            }
          ]
        },
        {
          "question": "ما النتيجة الجزيئية المباشرة المبنية على الشكل (ب)؟",
          "choix": [
            {
              "texte": "في غياب CO₂ تتوقّف حلقة كالفن ← لا يتجدّد NADP⁺ وADP, Pi فتنفد شروط المرحلة الكيموضوئية",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يتوقّف التركيب الضوئي كاملًا وفورًا عند غياب CO₂ في الوسط رغم وجود الضوء",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق حلقة تجديد NADP⁺ وADP, Pi (0.75 ن)!"
            },
            {
              "texte": "يتلف النظام الضوئي PSII في التيلاكويد نهائيًا وبشكل مباشر بسبب غياب CO₂",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "التوقّف وظيفي (نقص مستقبلات) وليس تلفًا نهائيًا لـ PSII."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "غياب CO₂ يوقف حلقة كالفن فيمنع تجديد NADP⁺ وADP, Pi ← وبنفادهما يتوقّف نقل الإلكترونات والتحلّل الضوئي للماء وانطلاق O₂.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن انطلاق غاز O₂ من اليخضور يتوقّف بعد دقائق قليلة في غياب CO₂ رغم استمرار الإضاءة.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا يكرر نتيجة الشكل (أ) دون آلية التجديد."
            },
            {
              "texte": "غياب CO₂ يوقف تجديد المرافق المُرجَع في الميتوكوندري فينقطع النقل الإلكتروني التنفسي.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "انتبه! هذا يحدث في الميتوكوندري (تنفّس) وليس في الصانعة؛ في التركيب الضوئي المرافق هو NADPH, H⁺!"
            }
          ]
        }
      ]
    }
  }
,
{
  "id": "u6-hill-o2-source",
  "uniteId": "u6",
  "unitId": "u6",
  "engine": "poches",
  "titre": "تجربة هيل ومصدر O₂",
  "duree": "≈ 2 د",
  "ideeBac": "انطلاق O₂ في تجربة هيل يتطلّب ضوءًا ومستقبِلًا اصطناعيًا فيدلّ على التحلّل الضوئي للماء.",
  "defi": {
    "id": "u6-hill-o2-source",
    "uniteLabel": "الوحدة 6 · تحويل الطاقة الضوئية إلى طاقة كيميائية كامنة",
    "unitId": "u6",
    "consigneJetons": [
      "باستغلال",
      "نتائج",
      "تجربة",
      "هيل",
      "(Hill)،",
      "بيّن",
      "شروط",
      "انطلاق",
      "غاز",
      "O₂",
      "في",
      "وجود",
      "معلّق",
      "صانعات",
      "خضراء",
      "معزولة،",
      "ثمّ",
      "استنتج",
      "مصدر",
      "الأكسجين",
      "المنطلق."
    ],
    "requiredTokens": [
      "باستغلال نتائج تجربة هيل (Hill)،",
      "بيّن شروط انطلاق غاز O₂ في وجود معلّق صانعات خضراء معزولة،",
      "استنتج مصدر الأكسجين المنطلق."
    ],
    "optionalContextTokens": [],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "blocs": [
      {
        "id": "b1",
        "label": "استغلال نتائج تجربة هيل (الضوء + المستقبل Fe³⁺)",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "بيان شروط انطلاق O₂",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "استنتاج مصدر O₂: الماء",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال نتائج تجربة هيل (Hill)،…",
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
          "planStepAr": "استغلال نتائج تجربة هيل (الضوء + المستقبل Fe³⁺)",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "montrer",
          "labelAr": "الفعل الإجرائي «بيّن»",
          "planStepAr": "بيان شروط انطلاق O₂",
          "tokenIds": [
            "بيّن"
          ]
        },
        {
          "id": "conclure",
          "labelAr": "الفعل الإجرائي «استنتج»",
          "planStepAr": "استنتاج مصدر O₂: الماء",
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
        "texte": "باستغلال نتائج تجربة هيل (Hill)،",
        "type": "trigger",
        "plan": "استغلال نتائج تجربة هيل (الضوء + المستقبل Fe³⁺)"
      },
      {
        "id": "s2",
        "texte": " لا ينطلق O₂ إلا بوجود الضوء والمستقبِل الاصطناعي Fe³⁺، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "بيّن شروط انطلاق غاز O₂ في وجود معلّق صانعات خضراء معزولة،",
        "type": "trigger",
        "plan": "بيان شروط انطلاق O₂"
      },
      {
        "id": "s4",
        "texte": " فشرطاه الضوء ومستقبِل للإلكترونات، ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "استنتج مصدر الأكسجين المنطلق.",
        "type": "trigger",
        "plan": "استنتاج مصدر O₂: الماء"
      }
    ],
    "copiePiegee": "يحدث التحلّل الضوئي للماء تحت تأثير الضوء فيتحرّر غاز O₂ وإلكترونات وبروتونات H⁺.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — سرد معادلة التحلّل الضوئي دون استغلال دور Fe³⁺ ولا شروط الوثيقة",
        "correct": true,
        "feedback": "أغفل استغلال نتائج هيل (دور المستقبل) وشرطي الانطلاق."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة لأنّه ذكر التحلّل الضوئي للماء وانطلاق O₂ بدقة علمية",
        "correct": false,
        "feedback": "المعلومة صحيحة لكن التعليمة طلبت استغلال الوثيقة وبيان الشروط."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ المعادلة تختصر كلّ شروط تجربة هيل المطلوبة",
        "correct": false,
        "feedback": "المعادلة لا تُغني عن استغلال نتائج التجربة واستنتاج المصدر."
      }
    ],
    "feedbackPiege": "ذكر التحلّل الضوئي دون استغلال دور المستقبِل الاصطناعي Fe³⁺ ودون صياغة الشروط ثمّ الاستنتاج."
  }
},
{
  "id": "u6-apg-rudp-transition",
  "uniteId": "u6",
  "unitId": "u6",
  "engine": "poches",
  "titre": "منحنى APG وRuDP عند انقطاع الضوء",
  "duree": "≈ 2 د",
  "ideeBac": "في الظلام يتراكم APG وينخفض RuDP لأنّ ATP وNADPH, H⁺ لم يعودا يتجدّدان.",
  "defi": {
    "id": "u6-apg-rudp-transition",
    "uniteLabel": "الوحدة 6 · تحويل الطاقة الضوئية إلى طاقة كيميائية كامنة",
    "unitId": "u6",
    "consigneJetons": [
      "حلّل",
      "منحنيي",
      "تغيّر",
      "كمية",
      "APG",
      "وRuDP",
      "عند",
      "الانتقال",
      "من",
      "الضوء",
      "إلى",
      "الظلام،",
      "ثمّ",
      "استخلص",
      "العلاقة",
      "بين",
      "المرحلتين",
      "الكيموضوئية",
      "والكيموحيوية."
    ],
    "requiredTokens": [
      "حلّل منحنيي تغيّر كمية APG وRuDP عند الانتقال من الضوء إلى الظلام،",
      "استخلص العلاقة بين المرحلتين الكيموضوئية والكيموحيوية."
    ],
    "optionalContextTokens": [],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "blocs": [
      {
        "id": "b1",
        "label": "تحليل منحنى APG وRuDP بالقيم (من ضوء إلى ظلام)",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "استخلاص العلاقة بين المرحلتين",
        "obligatoire": true
      }
    ],
    "amorces": [
      {
        "texte": "حلّل منحنيي تغيّر كمية APG وRuDP…",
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
          "id": "analyser",
          "labelAr": "الفعل الإجرائي «حلّل»",
          "planStepAr": "تحليل منحنى APG وRuDP بالقيم (من ضوء إلى ظلام)",
          "tokenIds": [
            "حلّل"
          ]
        },
        {
          "id": "conclure",
          "labelAr": "الفعل الإجرائي «استخلص»",
          "planStepAr": "استخلاص العلاقة بين المرحلتين",
          "tokenIds": [
            "استخلص"
          ]
        }
      ],
      "toleratedTokenIds": [
        "منحنيي",
        "ثمّ",
        "بين"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "حلّل منحنيي تغيّر كمية APG وRuDP عند الانتقال من الضوء إلى الظلام،",
        "type": "trigger",
        "plan": "تحليل منحنى APG وRuDP بالقيم (من ضوء إلى ظلام)"
      },
      {
        "id": "s2",
        "texte": " ترتفع كمية APG وتنخفض كمية RuDP مباشرةً بعد انقطاع الضوء، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "استخلص العلاقة بين المرحلتين الكيموضوئية والكيموحيوية.",
        "type": "trigger",
        "plan": "استخلاص العلاقة بين المرحلتين"
      }
    ],
    "copiePiegee": "في الظلام يتوقّف تركيب ATP وNADPH, H⁺ فتتوقّف إرجاع APG إلى TP ولا يتجدّد RuDP.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يخسر نقاطًا — فسّر بنقص ATP وNADPH, H⁺ مباشرةً دون تحليل منحنيي APG وRuDP",
        "correct": true,
        "feedback": "بدأ بالتفسير وأهمل التحليل القيمي للمنحنيين كما طلب «حلّل»."
      },
      {
        "id": "c2",
        "texte": "يأخذ العلامة كاملة لأنّ تفسيره بغياب ATP وNADPH, H⁺ صحيح علميًا",
        "correct": false,
        "feedback": "التفسير صحيح لكن التعليمة فرضت التحليل أولًا ثمّ الاستخلاص."
      },
      {
        "id": "c3",
        "texte": "ينال النقطة كاملة لأنّ العلاقة بين المرحلتين معروفة في الدرس",
        "correct": false,
        "feedback": "الدرس لا يُغني عن تحليل معطيات الوثيقة."
      }
    ],
    "feedbackPiege": "فسّر مباشرةً بنقص ATP وNADPH, H⁺ دون تحليل تطوّر APG وRuDP بالقيم أولًا."
  }
},
{
  "id": "u6-calvin-apg-obscurite",
  "uniteId": "u6",
  "unitId": "u6",
  "engine": "squelette",
  "titre": "تراكم APG بعد انقطاع الضوء (كالفن)",
  "duree": "≈ 2 د",
  "ideeBac": "ارتفاع APG في الظلام يدلّ على توقّف تحوّله لغياب نواتج المرحلة الكيموضوئية.",
  "defi": {
    "id": "u6-calvin-apg-obscurite",
      "sanad": "تتمّ في الحشوة تفاعلات حلقة كالفن التي تحوّل مركّب APG إلى سكريات بفضل نواتج المرحلة الكيموضوئية. لتحديد علاقة هذه الحلقة بالضوء، تتبّعت كمية APG بعد نقل نبات من الضوء إلى الظلام.",
    "uniteLabel": "الوحدة 6 · تحويل الطاقة الضوئية إلى طاقة كيميائية كامنة",
    "unitId": "u6",
    "consigne": "حلّل تغيّر كمية APG بعد الانتقال من الضوء إلى الظلام.",
    "type": "courbe",
    "courbe": [
      {
        "x": 4,
        "y": 20
      },
      {
        "x": 50,
        "y": 60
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
        "y": 20,
        "label": "0 ثا"
      },
      {
        "id": "p1",
        "x": 50,
        "y": 60,
        "label": "30 ثا"
      },
      {
        "id": "p2",
        "x": 94,
        "y": 95,
        "label": "60 ثا"
      }
    ],
    "ruptureAttendueId": "p1",
    "tendanceAttendue": "hausse",
    "valeurDepartAttendue": "20",
    "valeurArriveeAttendue": "95",
    "uniteAttendue": "و.إ",
    "choixValeurs": [
      "20",
      "60",
      "95",
      "0"
    ],
    "choixUnites": [
      "و.إ",
      "%"
    ],
    "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
    "sujetLabel": "كمية APG (و.إ)",
    "domaines": [
      {
        "id": "avant",
        "label": "من 0 إلى 30 ثا",
        "labelCourt": "0–30 ثا",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "60",
        "valeurDepartAttendue": "20",
        "valeurArriveeAttendue": "60"
      },
      {
        "id": "apres",
        "label": "من 30 إلى 60 ثا",
        "labelCourt": "30–60 ثا",
        "tendanceAttendue": "hausse",
        "valeurAttendue": "95",
        "valeurDepartAttendue": "60",
        "valeurArriveeAttendue": "95"
      }
    ],
    "axeXLabel": "الزمن بعد إطفاء الضوء (ثا)",
    "axeYLabel": "كمية APG (و.إ)",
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
        "val": 20,
        "etiquette": "20"
      },
      {
        "x": 50,
        "val": 60,
        "etiquette": "60"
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
        "label": "0 ثا"
      },
      {
        "x": 50,
        "label": "30 ثا"
      },
      {
        "x": 94,
        "label": "60 ثا"
      }
    ],
    "conclusions": [
      {
        "texte": "في الظلام يتراكم APG ويتوقّف تحوّله مباشرةً بعد انقطاع الضوء.",
        "correct": true,
        "feedback": "استنتاج صحيح يصف تراكم APG."
      },
      {
        "texte": "نستنتج أنّ كمية APG ترتفع من 20 إلى 95 و.إ خلال 60 ثا.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ نقص ATP وNADPH, H⁺ هو ما يرفع APG في الظلام.",
        "correct": false,
        "feedback": "تفسير بآلية المرحلة الكيموضوئية خارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  }
},
{
  "id": "u6-dcmu-psii-bloque",
  "uniteId": "u6",
  "unitId": "u6",
  "engine": "stylo",
  "titre": "مبيد DCMU وحجب السلسلة الضوئية",
  "duree": "≈ 3 د",
  "ideeBac": "DCMU يمنع انتقال الإلكترونات بعد PSII فيوقف التحلّل الضوئي للماء وإرجاع NADP⁺.",
  "defi": {
    "id": "u6-dcmu-psii-bloque",
    "uniteLabel": "الوحدة 6 · تحويل الطاقة الضوئية إلى طاقة كيميائية كامنة",
    "unitId": "u6",
    "probleme": "كيف يوقف DCMU انطلاق O₂ وإنتاج NADPH, H⁺ في الضوء؟",
    "docA": "معلّق تيلاكويدات في الضوء: شاهد ← انطلاق O₂ وإرجاع NADP⁺ إلى NADPH, H⁺ طبيعي | مع DCMU ← توقّف O₂ وتوقّف إرجاع NADP⁺.",
    "docB": "يثبّط DCMU انتقال الإلكترونات بين PSII والنواقل T1 في السلسلة التركيبية الضوئية.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): أثر DCMU على معلّق تيلاكويدات في الضوء",
      "colonnes": ["انطلاق O₂", "إرجاع NADP⁺ إلى NADPH,H⁺"],
      "lignes": [
        { "enteteAr": "شاهد", "cellules": ["طبيعي", "طبيعي"] },
        { "enteteAr": "مع DCMU", "cellules": ["توقّف", "توقّف"], "accent": "alerte" }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "بوجود DCMU يتوقّف انطلاق O₂ وإرجاع NADP⁺ رغم توفر الضوء",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "DCMU يثبّط انتقال الإلكترونات بين PSII وT1 في السلسلة",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "موقع الحجب يظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "DCMU يمنع وصول الضوء إلى أصبغة اليخضور داخل التيلاكويد",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! المعطى حجب إلكتروني لا امتصاص ضوئي."
          }
        ]
      },
      {
        "question": "ما الأثر الجزيئي المباشر الموضّح في (ب)؟",
        "choix": [
          {
            "texte": "حجب PSII→T1 يوقف سريان الإلكترونات فلا يُرجَع NADP⁺ ولا يتأكسد الماء",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن يتوقّف تركيب المادة العضوية في حلقة كالفن بالظلام مباشرةً",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (حجب السلسلة/التحلّل الضوئي)!"
          },
          {
            "texte": "يثبّط DCMU إنزيم RuBisCO في حلقة كالفن فيوقف تثبيت CO₂ مباشرةً",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "الهدف الموثّق هو السلسلة التركيبية بين PSII وT1 لا RuBisCO."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "حجب PSII→T1 بـ DCMU ← توقف سريان الإلكترونات ← لا تحلّل ضوئي للماء ولا NADPH, H⁺",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن DCMU يوقف انطلاق O₂ في الضوء ويبقى NADP⁺ على حالته المؤكسدة.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون آلية حجب السلسلة وإرجاع NADP⁺."
          },
          {
            "texte": "زاد DCMU تركيب ATP فارتفع انطلاق O₂ ثمّ توقّف التفاعل الضوئي كاملًا.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! O₂ توقف ولم يزد بسبب حجب السلسلة."
          }
        ]
      }
    ]
  }
},
{
  "id": "u6-jagendorf-atp-obscurite",
  "uniteId": "u6",
  "unitId": "u6",
  "engine": "stylo",
  "titre": "تجربة ياغندورف وتركيب ATP في الظلام",
  "duree": "≈ 3 د",
  "ideeBac": "تدرّج H⁺ عبر التيلاكويد يكفي لتركيب ATP حتى في الظلام.",
  "defi": {
    "id": "u6-jagendorf-atp-obscurite",
    "uniteLabel": "الوحدة 6 · تحويل الطاقة الضوئية إلى طاقة كيميائية كامنة",
    "unitId": "u6",
    "probleme": "ما الشرط المباشر لتركيب ATP في الصانعة الخضراء وفق تجربة ياغندورف؟",
    "docA": "تيلاكويدات منقولة من وسط pH=4 إلى وسط pH=8 في الظلام مع ADP+Pi ← تركيب كمية معتبرة من ATP.",
    "docB": "ينشأ فرق تركيز H⁺ (تدرّج بروتوني) عبر غشاء التيلاكويد فتخرج H⁺ عبر الكرية المذنّبة ATP سنتاز.",
    "visuel": {
      "kind": "tableau",
      "titreAr": "الوثيقة (أ): تجربة ياغندورف على التيلاكويدات في الظلام",
      "colonnes": ["الشرط التجريبي", "تركيب ATP"],
      "lignes": [
        { "enteteAr": "الوسط الابتدائي", "cellules": ["pH = 4 (في الظلام)", "بداية التجربة"] },
        { "enteteAr": "بعد النقل + ADP + Pi", "cellules": ["pH = 8 (في الظلام)", "تركيب كمية معتبرة من ATP"], "accent": "alerte" }
      ]
    },
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "تُركَّب ATP في الظلام عند وجود فرق pH عبر غشاء التيلاكويد مع ADP+Pi",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "خروج H⁺ عبر الكرية المذنّبة ATP سنتاز هو الذي يفسفر ADP",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "دور الكرية المذنّبة وتدفّق H⁺ يظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "لا يمكن تركيب ATP إلا بوجود الضوء المباشر على التيلاكويدات",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! التجربة أُنجزت في الظلام ونتج ATP."
          }
        ]
      },
      {
        "question": "ما الآلية المباشرة الموضّحة في (ب)؟",
        "choix": [
          {
            "texte": "تدرّج H⁺ يدفع البروتونات عبر ATP سنتاز فتحفّز فسفرة ADP إلى ATP",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن يُركَّب ATP حتى في الظلام",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (تدرّج H⁺/ATP سنتاز)!"
          },
          {
            "texte": "يتحرّك NADPH, H⁺ عبر ATP سنتاز فيمنحها طاقة الفسفرة",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "المتدفّق الموثّق هو H⁺ لا NADPH, H⁺."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "فرق pH ← تدرّج H⁺ عبر ATP سنتاز ← فسفرة ADP إلى ATP حتى في الظلام",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن تركيب ATP يحدث في الظلام عند نقل التيلاكويدات بين وسطين مختلفي pH.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "تكرار لنتيجة (أ) دون آلية تدرّج H⁺ والكرية المذنّبة."
          },
          {
            "texte": "الضوء هو الذي أنشأ ATP مباشرةً رغم غياب الإشعاع في التجربة.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! الشرط المباشر هو التدرّج البروتوني لا الضوء."
          }
        ]
      }
    ]
  }
}
];
