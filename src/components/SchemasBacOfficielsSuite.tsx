// تتمّة الرسوم التخطيطية الأصلية لمواضيع البكالوريا الرسمية (2023–2026) — تعمل 100% دون اتّصال.

function SchemaCard({
  ariaLabel,
  title,
  leftTitle,
  leftItems,
  rightTitle,
  rightItems,
  accentLeft = '#1e5a40',
  accentRight = '#b91c1c',
  footer,
}: {
  ariaLabel: string;
  title: string;
  leftTitle: string;
  leftItems: string[];
  rightTitle: string;
  rightItems: string[];
  accentLeft?: string;
  accentRight?: string;
  footer: string;
}) {
  return (
    <svg
      viewBox="0 0 420 226"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label={ariaLabel}
    >
      <rect x="0" y="0" width="420" height="226" rx="10" fill="#fbfaf5" />
      <rect x="14" y="10" width="392" height="24" rx="6" fill="#173c35" />
      <text x="210" y="26" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#ffffff" direction="rtl">
        {title}
      </text>

      <rect x="216" y="42" width="190" height="148" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <rect x="228" y="50" width="166" height="22" rx="5" fill={accentLeft} />
      <text x="311" y="65" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#ffffff" direction="rtl">
        {leftTitle}
      </text>
      {leftItems.map((line, i) => (
        <text
          key={i}
          x="311"
          y={94 + i * 26}
          textAnchor="middle"
          fontSize="8.8"
          fontWeight="700"
          fill="#1e293b"
          direction="rtl"
        >
          {line}
        </text>
      ))}

      <rect x="14" y="42" width="190" height="148" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.2" />
      <rect x="26" y="50" width="166" height="22" rx="5" fill={accentRight} />
      <text x="109" y="65" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#ffffff" direction="rtl">
        {rightTitle}
      </text>
      {rightItems.map((line, i) => (
        <text
          key={i}
          x="109"
          y={94 + i * 26}
          textAnchor="middle"
          fontSize="8.8"
          fontWeight="700"
          fill="#1e293b"
          direction="rtl"
        >
          {line}
        </text>
      ))}

      <rect x="14" y="196" width="392" height="22" rx="6" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
      <text x="210" y="210.5" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#334155" direction="rtl">
        {footer}
      </text>
    </svg>
  );
}

export function SchemaZPsiiD12026() {
  return (
    <svg
      viewBox="0 0 420 232"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="مخطط Z لنقل الإلكترونات من PSII عبر QB وPSI إلى NADP+ مع نمذجة البروتين D1 والموقع Ser264"
    >
      <rect x="0" y="0" width="420" height="232" rx="10" fill="#fbfaf5" />
      <rect x="12" y="10" width="396" height="24" rx="6" fill="#173c35" />
      <text x="210" y="26" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#ffffff" direction="rtl">
        مخطّط سلسلة نقل الإلكترونات في التركيب الضوئي (المعالم 1 ← 4)
      </text>

      {/* repères 1, 2, 3, 4 دون كشف الإجابة مسبقًا */}
      <rect x="24" y="54" width="76" height="58" rx="10" fill="#1e5a40" />
      <text x="62" y="79" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">1</text>
      <text x="62" y="98" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#d1fae5">D1 / D2</text>

      <path d="M100 82 L144 82" stroke="#2563eb" strokeWidth="2.4" />
      <polygon points="140,76 150,82 140,88" fill="#2563eb" />
      <text x="122" y="74" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1d4ed8">e⁻</text>

      <rect x="150" y="54" width="84" height="58" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
      <text x="192" y="79" textAnchor="middle" fontSize="13" fontWeight="900" fill="#92400e">2</text>
      <text x="192" y="97" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#b45309">Ser264 (D1)</text>

      <path d="M234 82 L274 82" stroke="#2563eb" strokeWidth="2.4" />
      <polygon points="270,76 280,82 270,88" fill="#2563eb" />

      <rect x="280" y="54" width="60" height="58" rx="10" fill="#0f766e" />
      <text x="310" y="79" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">3</text>
      <text x="310" y="97" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#ccfbf1">ضوء</text>

      <path d="M340 82 L362 82" stroke="#2563eb" strokeWidth="2.2" />
      <rect x="358" y="54" width="50" height="58" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.3" />
      <text x="383" y="79" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0369a1">4</text>
      <text x="383" y="96" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#0c4a6e">إرجاع المستقبل</text>

      {/* أكسدة الماء */}
      <rect x="20" y="132" width="166" height="44" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <text x="103" y="150" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e5a40">
        2H₂O → O₂ + 4H⁺ + 4e⁻
      </text>
      <text x="103" y="166" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#334155" direction="rtl">
        تعويض إلكترونات المعلم (1)
      </text>

      {/* موقع D1 */}
      <rect x="198" y="132" width="208" height="44" rx="8" fill="#fff7ed" stroke="#fdba74" strokeWidth="1.2" />
      <text x="302" y="150" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#9a3412">
        D1: Ser264 · Phe265 · Phe255 · His215
      </text>
      <text x="302" y="166" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#7c2d12" direction="rtl">
        جيب تثبيت مستقبل الإلكترونات (المعلم 2)
      </text>

      <rect x="14" y="188" width="392" height="32" rx="6" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
      <text x="210" y="208" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#334155" direction="rtl">
        المعالم المرقّمة (1 ← 4): استغلّ تسلسل نقل الإلكترونات وموقع التثبيت على D1
      </text>
    </svg>
  );
}

export function SchemaAbetaSangCerveau2026() {
  return (
    <SchemaCard
      ariaLabel="صفائح الأميلويد Aβ في الدم والدماغ في وجود الأجسام المضادة Anti-Aβ"
      title="توزّع الأجسام المضادة Anti-Aβ بين الدم والنسيج الدماغي"
      leftTitle="في الدم (فعّال)"
      leftItems={['تشكّل معقّدات Anti-Aβ / Aβ', 'تثبّت على البالعات الكبيرة', 'بلعمة وتخلّص من صفائح الدم']}
      rightTitle="في الدماغ (غير فعّال)"
      rightItems={['الحاجز الدموي الدماغي يمنع العبور', 'غياب Anti-Aβ داخل النسيج', 'بقاء صفائح Aβ بنسبة ~100%']}
      footer="الفرق بين الوسطين يوجّه الفرضية نحو عدم عبور Anti-Aβ للحاجز الدموي الدماغي"
    />
  );
}

export function SchemaPyrenoideDiatomee2025() {
  return (
    <SchemaCard
      ariaLabel="مقارنة بنية الصانعة الخضراء عند السلالة العادية والطافرة للطحلب الدياتومي"
      title="بنية الصانعة الخضراء عند الطحلب الدياتومي (العادية مقابل الطافرة)"
      leftTitle="السلالة العادية"
      leftItems={['وجود البيرينويد داخل الحشوة', 'تجمّع إنزيم Rubisco وإنزيم CA', 'نموّ سريع وتثبيت عالٍ للكربون']}
      rightTitle="السلالة الطافرة"
      rightItems={['غياب البيرينويد وتبعثر Rubisco', 'غياب إنزيم CA داخل البيرينويد', 'نموّ ضعيف عند HCO₃⁻ منخفض']}
      footer="الخصائص البنيوية للبيرينويد ترفع تركيز CO₂ حول Rubisco"
    />
  );
}

export function SchemaFluxPyrenoideCo22025() {
  return (
    <SchemaCard
      ariaLabel="مسار تحويل HCO3- إلى CO2 وتثبيته بواسطة Rubisco داخل البيرينويد"
      title="آلية تركيز وتثبيت الكربون داخل البيرينويد"
      leftTitle="تحويل البيكربونات"
      leftItems={['دخول HCO₃⁻ نحو البيرينويد', 'إنزيم CA يحفّز HCO₃⁻ → CO₂', 'ارتفاع تركيز CO₂ الموضعي']}
      rightTitle="التثبيت الكيموحيوي"
      rightItems={['ارتباط CO₂ بـ RuDP عبر Rubisco', 'تشكّل APG ثمّ سكريات', 'نموّ فعّال للطحالب البحرية']}
      accentRight="#0f766e"
      footer="مسار متكامل: HCO₃⁻ ← (CA) ← CO₂ ← (Rubisco) ← APG"
    />
  );
}

export function SchemaAdoA1rMtb2025() {
  return (
    <SchemaCard
      ariaLabel="آلية عمل مستقبل الأدينوزين A1R وتأثير مادة الشاي Mtb على النوم"
      title="تأثير الأدينوزين ومادة الشاي Mtb على المستقبل A1R"
      leftTitle="في غياب Mtb (نوم)"
      leftItems={['ارتباط الأدينوزين بـ A1R', 'تفعيل Gi/Go وتثبيط دخول Ca²⁺', 'نقص النورأدرينالين ← النوم']}
      rightTitle="في وجود Mtb (يقظة)"
      rightItems={['تنافس Mtb على المستقبل A1R', 'استمرار دخول Ca²⁺ وإفراز النورأدرينالين', 'تأخّر النوم وبقاء اليقظة']}
      footer="مادة Mtb مثبّط تنافسي للأدينوزين على مستوى المستقبل A1R"
    />
  );
}

export function SchemaCanalNaScn1a2024() {
  return (
    <SchemaCard
      ariaLabel="حالات قناة Na+ الفولطية عند السليم والمصاب بطفرة Scn1a"
      title="قناة Na⁺ المرتبطة بالفولطية (مورّثة Scn1a) وتواتر كمونات العمل"
      leftTitle="شخص سليم (Ala 1772)"
      leftItems={['انغلاق كلّي لقناة Na⁺ (المرحلة 4)', 'عودة استقطاب سريعة ومنتظمة', 'تواتر طبيعي (6 كمونات / 40 ms)']}
      rightTitle="مصاب بالصرع (Val 1772)"
      rightItems={['بوابة تعطيل غير متكاملة بنيويًّا', 'استمرار تدفّق Na⁺ وتأخّر الاستقطاب', 'ارتفاع التواتر (10 كمونات) واختلال E/I']}
      footer="الطفرة في Scn1a تؤخّر عودة الاستقطاب فترفع تواتر الكمونات وإفراز الغلوتامات"
    />
  );
}

export function SchemaP53CycleCellulaire2024() {
  return (
    <SchemaCard
      ariaLabel="دور بروتين P53 في إيقاف الانقسام الخلوي عند غير المدخّن وفقده عند المدخّن"
      title="دور بروتين P53 في مراقبة الدورة الخلوية"
      leftTitle="غير المدخّن (P53 سليم)"
      leftItems={['تضرّر ADN ← تفعيل P53', 'إيقاف الانقسام أو إصلاح ADN', 'منع التكاثر العشوائي']}
      rightTitle="المدخّن (P53 طافر)"
      rightItems={['مادة BZP تُحدث طفرات ADN', 'تغيّر بنية P53 وفقدان وظيفته', 'انقسام عشوائي ← سرطان الرئة']}
      footer="بروتين P53 حارس الجينوم يمنع تحوّل الخلايا المتضرّرة إلى ورم"
    />
  );
}

export function SchemaP53Arg249Adn2024() {
  return (
    <SchemaCard
      ariaLabel="نمذجة طفرة Arg249 إلى Ser في بروتين P53 ومنع ارتباطه بالـ ADN"
      title="نمذجة ارتباط P53 بـ ADN وأثر طفرة Arg249 → Ser"
      leftTitle="P53 طبيعي (Arg249)"
      leftItems={['جذر Arg249 موجب الشحنة', 'تثبيت محكم مع خيط ADN', 'تنشيط مورّثات إيقاف الانقسام']}
      rightTitle="P53 طافر (Ser249)"
      rightItems={['استبدال Arg249 بـ Ser249', 'فقدان التكامل والارتباط بـ ADN', 'استمرار انقسام الخلايا السرطانية']}
      footer="استبدال حمض أميني واحد في موقع الارتباط يُفقد P53 وظيفته"
    />
  );
}

export function SchemaRubiscoCa1p2024() {
  return (
    <SchemaCard
      ariaLabel="التنافس بين الركيزة RuDP والمثبّط الليلي CA1P على الموقع الفعّال لإنزيم Rubisco"
      title="التثبيط التنافسي العكوس لإنزيم Rubisco بواسطة CA1P"
      leftTitle="في الضوء (نشاط 100%)"
      leftItems={['تفكّك CA1P وتوفّر الموقع الفعّال', 'ارتباط الركيزة RuDP وCO₂', 'تثبيت الكربون في حلقة كالفن']}
      rightTitle="في الظلام (نشاط 10%)"
      rightItems={['تراكم CA1P المشابه بنيويًّا لـ RuDP', 'شغل الموقع الفعّال لـ Rubisco', 'تثبيط عكوس يزول بعودة الضوء']}
      footer="CA1P مثبّط تنافسي عكوس ينظّم نشاط Rubisco بين الليل والنهار"
    />
  );
}

export function SchemaPhagocytoseSpa2024() {
  return (
    <SchemaCard
      ariaLabel="تشكّل المعقّدات المناعية وبلعمتها في غياب ووجود بكتيريا S. aureus"
      title="التخلّص من المستضدّ بالبلعمة في غياب ووجود S. aureus"
      leftTitle="غياب S. aureus"
      leftItems={['تشكّل معقّدات مناعية', 'تثبّت الجزء Fc على البالعة', 'بلعمة وتخلّص تامّ من المستضد']}
      rightTitle="وجود S. aureus"
      rightItems={['تشكّل المعقّدات المناعية مستمرّ', 'تعذّر التثبّت على البالعة', 'بقاء المستضدّ دون بلعمة']}
      footer="تعطيل البلعمة يحدث في مرحلة التثبّت لا في مرحلة التعرّف على المستضد"
    />
  );
}

export function SchemaSpaFcBlocage2024() {
  return (
    <SchemaCard
      ariaLabel="ارتباط بروتين SPA بالجزء الثابت Fc للجسم المضاد ومنع البلعمة"
      title="آلية تعطيل البلعمة بواسطة البروتين البكتيري SPA"
      leftTitle="المعقّد المناعي العادي"
      leftItems={['الجزء المتغيّر يثبّت المستضد', 'الجزء الثابت Fc حرّ ومكشوف', 'يرتبط بمستقبل Fc على البالعة']}
      rightTitle="في وجود بروتين SPA"
      rightItems={['يرتبط SPA بالجزء الثابت Fc', 'حجب موقع التثبّت على البالعة', 'توقّف البلعمة وهروب البكتيريا']}
      footer="بروتين SPA يمنع التعرّف بين الجزء Fc والمستقبل الغشائي للبالعة"
    />
  );
}

export function SchemaTyrArntMl9012023() {
  return (
    <SchemaCard
      ariaLabel="تثبيط إنزيم تنشيط التيروزين TyrRS عند طفيلي الملاريا بواسطة دواء ML901"
      title="التأثير الانتقائي لدواء ML901 على إنزيم TyrRS"
      leftTitle="عند الإنسان (سليم 100%)"
      leftItems={['الموقع الفعّال لـ TyrRS لا يثبّت ML901', 'تنشيط طبيعي للحمض Tyr مع ARNt', 'استمرار الترجمة دون أذى']}
      rightTitle="عند الطفيلي (مثبَّط)"
      rightItems={['ارتباط ML901 بالموقع الفعّال', 'منع تشكّل معقّد Tyr–ARNt', 'توقّف الترجمة وموت الطفيلي']}
      footer="الانتقائية تعود لاختلاف بنية الموقع الفعّال بين الإنسان والطفيلي"
    />
  );
}

export function SchemaAromataseEstradiol2023() {
  return (
    <SchemaCard
      ariaLabel="دور إنزيم الأروماتاز في تحويل الأندروجين إلى إستراديول محفّز لنموّ الورم"
      title="دور إنزيم الأروماتاز في تكاثر خلايا سرطان الثدي"
      leftTitle="التحفيز الإنزيمي (الأروماتاز)"
      leftItems={['ارتباط الركيزة الأندروجين بالإنزيم', 'تحويل الأندروجين إلى إستراديول', 'إنتاج مستمرّ لهرمون الإستراديول']}
      rightTitle="الأثر على الخلايا السرطانية"
      rightItems={['ارتباط الإستراديول بالخلايا المستهدفة', 'تحفيز الانقسامات الخلوية المتتالية', 'نموّ وتضاعف الورم في نسيج الثدي']}
      footer="دور إنزيم الأروماتاز في إنتاج الإستراديول المحفّز لتكاثر الخلايا السرطانية"
    />
  );
}

export function SchemaQuercetineAromatase2023() {
  return (
    <SchemaCard
      ariaLabel="نمذجة التنافس بين الكيرستين والأندروجين على الموقع الفعّال للأروماتاز"
      title="التنافس الجزيئي للكيرستين في الموقع الفعّال للأروماتاز"
      leftTitle="الأندروجين (الركيزة)"
      leftItems={['يتكامل مع الموقع الفعّال', 'يتحوّل إلى إستراديول', 'ينشّط انقسام الورم']}
      rightTitle="الكيرستين (المثبّط)"
      rightItems={['تماثل بنيوي مع الأندروجين', 'تثبيط تنافسي للموقع الفعّال', 'انعدام النشاط عند 50 µM']}
      footer="التشابه البنيوي يفسّر قدرة الكيرستين على تعطيل الأروماتاز"
    />
  );
}

export function SchemaPerforineLtcMembrane2023() {
  return (
    <SchemaCard
      ariaLabel="التعرّف المزدوج للخلية LTc وإفراز البرفورين المحدث لقنوات في غشاء الخلية المصابة"
      title="آلية تخريب الخلية المصابة بواسطة LTc والبرفورين"
      leftTitle="1. التعرّف المزدوج"
      leftItems={['TCR + CD8 على غشاء LTc', 'CMH I + ببتيد مستضدي على المصابة', 'تفعيل إفراز الحويصلات']}
      rightTitle="2. الانحلال بالبرفورين"
      rightItems={['إطراح البرفورين والغرانزيم', 'تشكّل قنوات غشائية ودخول الماء', 'صدمة حلولية وانحلال الخلية']}
      accentRight="#0f766e"
      footer="استجابة مناعية نوعية ذات وساطة خلوية تقصي الخلايا المصابة بدقّة"
    />
  );
}

export function SchemaPsiiDcmu2023() {
  return (
    <SchemaCard
      ariaLabel="تثبيط سلسلة نقل الإلكترونات في غشاء التيلاكويد بواسطة مبيد DCMU عند PSII"
      title="تأثير مبيد DCMU على النظام الضوئي PSII في التيلاكويد"
      leftTitle="شروط عادية (ضوء)"
      leftItems={['أكسدة الماء ← O₂ + H⁺ + e⁻', 'نقل e⁻ عبر السلسلة وضخّ H⁺', 'تركيب ATP وNADPH,H⁺']}
      rightTitle="في وجود DCMU"
      rightItems={['تثبّت DCMU على مستوى PSII', 'توقّف نقل الإلكترونات وطرح O₂', 'توقّف ATP وNADPH, H⁺ وحلقة كالفن']}
      footer="تعطيل المرحلة الكيموضوئية يوقف حتمًا المرحلة الكيموحيوية"
    />
  );
}
