// الدروس النصّية التفاعلية (37 ملف HTML → 58 درسًا — تغطية 100%)
// كل درس يربط بملفه المصدر + الفصل المطلوب + سؤال الدرس (الإشكالية).
// تُعرض داخل قارئ الدروس ثم تُربط بالطريقة الستة (ProtocoleRunner).

export interface LeconPassive {
  lessonId: string;
  fichier: string;
  chapitre?: string;
  question: string;
}

export const LECONS_PASSIVES: Record<string, LeconPassive> = {
  'd1-u1-l1-expression-genique': { lessonId: 'd1-u1-l1-expression-genique', fichier: 'lecon_d1_u1_expression_genique.html', question: 'كيف تُترجَم المعلومة الوراثية المحفوظة في النواة إلى بروتين وظيفي يحدّد النمط الظاهري؟' },
  amino_acid_behavior: { lessonId: 'amino_acid_behavior', fichier: 'lecon_d1_u2_amino_acid_behavior.html', question: 'كيف يؤثّر pH الوسط على تأيّن الأحماض الأمينية واتجاه هجرتها في المجال الكهربائي؟' },
  'd1-u3-l1-enzyme': { lessonId: 'd1-u3-l1-enzyme', fichier: 'lecon_d1_u3_enzyme_substrate.html', question: 'لماذا تثبت سرعة التفاعل الإنزيمي عند Vmax رغم الاستمرار في زيادة تركيز الركيزة؟' },
  enzyme_inhibitors: { lessonId: 'enzyme_inhibitors', fichier: 'lecon_d1_u3_enzyme_inhibitors.html', question: 'كيف نميّز بين آليتَي التثبيط التنافسي وغير التنافسي على مستوى الإنزيم؟' },
  immunity_memory_response: { lessonId: 'immunity_memory_response', fichier: 'lecon_d1_u4_memory_response.html', question: 'ما الفرق بين الاستجابة المناعية الأولية والثانوية؟ وكيف يفسّر ذلك مبدأ التلقيح؟' },
  immunity_hiv_aids: { lessonId: 'immunity_hiv_aids', fichier: 'lecon_d1_u4_hiv_aids.html', question: 'كيف يؤدّي استهداف الخلايا الحاملة لمؤشّر CD4 إلى انهيار كامل للجهاز المناعي؟' },
  prerequis2AS_genetique: { lessonId: 'prerequis2AS_genetique', fichier: 'lecon_d1_u4_prerequis_genetique.html', question: 'كيف يُنتج اجتماع أليلين متقابلين سيادةً تامةً أو تساوي السيادة؟' },
  phase1_chapitres_1_2: { lessonId: 'phase1_chapitres_1_2', fichier: 'phase1_chapitres_1_2.html', chapitre: 'ch1', question: 'أين يتمّ تركيب البروتين في الخلية الإفرازية؟' },
  lecon_transcription: { lessonId: 'lecon_transcription', fichier: 'lecon_transcription.html', chapitre: 'ch3', question: 'كيف تنتقل نسخة من المعلومة الوراثية من النواة إلى الهيولى رغم بقاء ADN في النواة؟' },
  phase1_chapitres_1_2_2: { lessonId: 'phase1_chapitres_1_2_2', fichier: 'phase1_chapitres_1_2.html', chapitre: 'ch2', question: 'كيف نترجم 4 أحرف إلى 20 كلمة؟' },
  phase2_chapitres_3_4: { lessonId: 'phase2_chapitres_3_4', fichier: 'phase2_chapitres_3_4.html', chapitre: 'ch3', question: 'كيف يتحول الـ ARNm إلى سلسلة بيبتيدية في أجزاء من الثانية؟' },
  lecon_representation: { lessonId: 'lecon_representation', fichier: 'lecon_representation.html', chapitre: undefined, question: 'ثلاث صور مختلفة لجزيء واحد، فأيها البنية الحقيقية؟' },
  phase2_chapitres_3_4_2: { lessonId: 'phase2_chapitres_3_4_2', fichier: 'phase2_chapitres_3_4.html', chapitre: 'ch4', question: 'لماذا يفقد البروتين وظيفته إذا تغيّر شكله؟' },
  phase3_chapitres_5_6: { lessonId: 'phase3_chapitres_5_6', fichier: 'phase3_chapitres_5_6.html', chapitre: 'ch5', question: 'كيف يؤدي تغير حمض أميني واحد إلى مرض قاتل؟' },
  phase3_chapitres_5_6_2: { lessonId: 'phase3_chapitres_5_6_2', fichier: 'phase3_chapitres_5_6.html', chapitre: 'ch6', question: 'كيف تنجز الإنزيمات تفاعلات معقدة في درجة حرارة الجسم (37°C)؟' },
  lecon_activite_structure: { lessonId: 'lecon_activite_structure', fichier: 'lecon_activite_structure.html', chapitre: undefined, question: 'نفس النشا يُهضم في الفم ولا يُهضم في المعدة، فلماذا؟' },
  phase4_chapitres_7_8: { lessonId: 'phase4_chapitres_7_8', fichier: 'phase4_chapitres_7_8.html', chapitre: 'ch7', question: 'لماذا يعمل إنزيم الببسين في المعدة (pH = 2) ويتوقف في الأمعاء؟' },
  phase4_chapitres_7_8_2: { lessonId: 'phase4_chapitres_7_8_2', fichier: 'phase4_chapitres_7_8.html', chapitre: 'ch8', question: 'لماذا نحفظ اللحوم واللقاحات في الثلاجة (0°C إلى 4°C) ولا نغليها؟' },
  phase5_chapitres_9_10: { lessonId: 'phase5_chapitres_9_10', fichier: 'phase5_chapitres_9_10.html', chapitre: 'ch9', question: 'لماذا يرفض الجسم زرع الأعضاء من شخص آخر؟' },
  phase5_chapitres_9_10_2: { lessonId: 'phase5_chapitres_9_10_2', fichier: 'phase5_chapitres_9_10.html', chapitre: 'ch10', question: 'لماذا تكون الزمرة O معطياً عاماً بينما الزمرة AB مستقبلاً عاماً؟' },
  phase6_chapitres_11_12: { lessonId: 'phase6_chapitres_11_12', fichier: 'phase6_chapitres_11_12.html', chapitre: 'ch11', question: 'كيف يحمي المصل المناعي حيواناً من سم الكزاز القاتل؟' },
  phase6_chapitres_11_12_2: { lessonId: 'phase6_chapitres_11_12_2', fichier: 'phase6_chapitres_11_12.html', chapitre: 'ch12', question: 'هل يقوم الجسم المضاد بتخريب المستضد بنفسه؟' },
  phase7_chapitres_13_14: { lessonId: 'phase7_chapitres_13_14', fichier: 'phase7_chapitres_13_14.html', chapitre: 'ch13', question: 'كيف يقضي الجسم على الفيروسات المختبئة داخل الخلايا المصابة؟' },
  phase7_chapitres_13_14_2: { lessonId: 'phase7_chapitres_13_14_2', fichier: 'phase7_chapitres_13_14.html', chapitre: 'ch14', question: 'لماذا يدمر فيروس الإيدز (VIH) المناعة بالكامل رغم أنه يهاجم خلايا LT4 فقط؟' },
  phase8_chapitres_15_16: { lessonId: 'phase8_chapitres_15_16', fichier: 'phase8_chapitres_15_16.html', chapitre: 'ch15', question: 'لماذا يكون داخل الليف العصبي سالباً وخارجه موجباً أثناء الراحة؟' },
  phase8_chapitres_15_16_2: { lessonId: 'phase8_chapitres_15_16_2', fichier: 'phase8_chapitres_15_16.html', chapitre: 'ch16', question: 'كيف تتولد وتنتقل الرسالة العصبية على طول الليف العصبي في أجزاء من الملي ثانية؟' },
  phase9_chapitres_17_18: { lessonId: 'phase9_chapitres_17_18', fichier: 'phase9_chapitres_17_18.html', chapitre: 'ch17', question: 'كيف تعبر الرسالة العصبية الفراغ الفاصل بين خليتين عصبيتين؟' },
  phase9_chapitres_17_18_2: { lessonId: 'phase9_chapitres_17_18_2', fichier: 'phase9_chapitres_17_18.html', chapitre: 'ch18', question: 'كيف تتخذ الخلية العصبية الحركية قرار الانقباض أو الاسترخاء عندما تتلقى آلاف السيالات المتضادة؟' },
  phase10_chapitres_19_20: { lessonId: 'phase10_chapitres_19_20', fichier: 'phase10_chapitres_19_20.html', chapitre: 'ch19', question: 'كيف يوقف المورفين آلام الحروق والعمليات الجراحية الشديدة؟' },
  phase10_chapitres_19_20_2: { lessonId: 'phase10_chapitres_19_20_2', fichier: 'phase10_chapitres_19_20.html', chapitre: 'ch20', question: 'كيف تحول النباتات الخضراء أشعة الشمس إلى مادة عضوية (النشاء)؟' },
  phase11_chapitres_21_22_2: { lessonId: 'phase11_chapitres_21_22_2', fichier: 'phase11_chapitres_21_22.html', chapitre: 'ch21', question: 'من أين يأتي الأكسجين الذي نتنفسه؟ من غاز CO₂ أم من الماء H₂O؟' },
  phase12_chapitres_23_24: { lessonId: 'phase12_chapitres_23_24', fichier: 'phase12_chapitres_23_24.html', chapitre: 'ch23', question: 'كيف يبني النبات جذوعه وأوراقه وثماره انطلاقا من غاز في الهواء؟' },
  phase12_chapitres_23_24_2: { lessonId: 'phase12_chapitres_23_24_2', fichier: 'phase12_chapitres_23_24.html', chapitre: 'ch24', question: 'لماذا تتوقف المرحلة الكيميوحيوية في الظلام بعد ثوانٍ رغم أنها لا تتطلب ضوءاً؟' },
  phase13_chapitres_25_26: { lessonId: 'phase13_chapitres_25_26', fichier: 'phase13_chapitres_25_26.html', chapitre: 'ch25', question: 'كيف تستخرج الخلية الطاقة الأولية من الغلوكوز حتى في غياب الأكسجين؟' },
  phase13_chapitres_25_26_2: { lessonId: 'phase13_chapitres_25_26_2', fichier: 'phase13_chapitres_25_26.html', chapitre: 'ch26', question: 'كيف يحرر الميتوكوندري الطاقة الهائلة المخزنة في حمض البيروفيك؟' },
  phase14_chapitres_27_28: { lessonId: 'phase14_chapitres_27_28', fichier: 'phase14_chapitres_27_28.html', chapitre: 'ch27', question: 'لماذا نموت خلال دقائق معدودة إذا انقطع عنا الأكسجين؟' },
  phase14_chapitres_27_28_2: { lessonId: 'phase14_chapitres_27_28_2', fichier: 'phase14_chapitres_27_28.html', chapitre: 'ch28', question: 'كيف تعيش خلايا الخميرة أو عضلاتنا المجهدة دون أكسجين؟' },
  phase15_chapitres_29_30: { lessonId: 'phase15_chapitres_29_30', fichier: 'phase15_chapitres_29_30.html', chapitre: 'ch29', question: 'لماذا تتشابه آليات إنتاج الـ ATP في الصانعة والميتوكوندري رغم اختلاف وظائفهما؟' },
  phase15_chapitres_29_30_2: { lessonId: 'phase15_chapitres_29_30_2', fichier: 'phase15_chapitres_29_30.html', chapitre: 'ch30', question: 'كيف يستمر توازن الحياة على كوكب الأرض منذ ملايين السنين دون نفاد الأكسجين أو الكربون؟' },
  phase16_chapitres_31_32: { lessonId: 'phase16_chapitres_31_32', fichier: 'phase16_chapitres_31_32.html', chapitre: 'ch31', question: 'لماذا تتمركز 90% من زلازل وبراكين العالم في أحزمة جغرافية ضيقة جداً؟' },
  phase16_chapitres_31_32_2: { lessonId: 'phase16_chapitres_31_32_2', fichier: 'phase16_chapitres_31_32.html', chapitre: 'ch32', question: 'كيف نثبت أن قاع المحيط الأطلسي يتسع وأن قارة إفريقيا تبتعد عن أمريكا؟' },
  phase17_chapitres_33_34: { lessonId: 'phase17_chapitres_33_34', fichier: 'phase17_chapitres_33_34.html', chapitre: 'ch33', question: 'لماذا لا يزداد حجم الأرض رغم الاتساع المستمر لقاع المحيطات عند الظهرات؟' },
  phase17_chapitres_33_34_2: { lessonId: 'phase17_chapitres_33_34_2', fichier: 'phase17_chapitres_33_34.html', chapitre: 'ch34', question: 'كيف ينصهر صخر البيريدوتيت في منطقة الغوص عند حرارة منخفضة (800°C)؟' },
  phase18_chapitres_35_36: { lessonId: 'phase18_chapitres_35_36', fichier: 'phase18_chapitres_35_36.html', chapitre: 'ch35', question: 'من أين تأتي الحرارة الهائلة التي تذيب الصخور وتدفع البراكين؟' },
  phase18_chapitres_35_36_2: { lessonId: 'phase18_chapitres_35_36_2', fichier: 'phase18_chapitres_35_36.html', chapitre: 'ch36', question: 'كيف تتحول الحرارة الصامتة في باطن الأرض إلى محرك جبار يحرك القارات؟' },
  phase19_chapitres_37_38: { lessonId: 'phase19_chapitres_37_38', fichier: 'phase19_chapitres_37_38.html', chapitre: 'ch37', question: 'كيف عرفنا أن باطن الأرض مكون من طبقات وأن نواتها الخارجية سائلة دون حفر الأرض؟' },
  phase19_chapitres_37_38_2: { lessonId: 'phase19_chapitres_37_38_2', fichier: 'phase19_chapitres_37_38.html', chapitre: 'ch38', question: 'لماذا يختلف التركيب المعدني لصخور القارات عن صخور قاع المحيطات وأعماق البرنس؟' },
  phase20_chapitres_39_40: { lessonId: 'phase20_chapitres_39_40', fichier: 'phase20_chapitres_39_40.html', chapitre: 'ch39', question: 'لماذا يبقى حديد النواة الداخلية (البذرة) صلباً رغم أن حرارته تفوق 5000°C؟' },
  phase20_chapitres_39_40_2: { lessonId: 'phase20_chapitres_39_40_2', fichier: 'phase20_chapitres_39_40.html', chapitre: 'ch40', question: 'لماذا تنثني بعض الصخور كالمطاط بينما تنكسر صخور أخرى كالزجاج؟' },
  phase21_chapitres_41_42: { lessonId: 'phase21_chapitres_41_42', fichier: 'phase21_chapitres_41_42.html', chapitre: 'ch41', question: 'كيف ينصهر البيريدوتيت الجاف تحت الظهرة المحيطية رغم غياب الماء؟' },
  phase21_chapitres_41_42_2: { lessonId: 'phase21_chapitres_41_42_2', fichier: 'phase21_chapitres_41_42.html', chapitre: 'ch42', question: 'كيف تكونت قمة إيفرست (8848 متر) وسلسلة الأطلس التلي؟' },
  phase22_chapitres_43_44: { lessonId: 'phase22_chapitres_43_44', fichier: 'phase22_chapitres_43_44.html', chapitre: 'ch43', question: 'هل الصخور مواد جامدة لا تتغير أبداً بمرور الزمن؟' },
  phase22_chapitres_43_44_2: { lessonId: 'phase22_chapitres_43_44_2', fichier: 'phase22_chapitres_43_44.html', chapitre: 'ch44', question: 'كيف تختزن صحراء الجزائر الجافة أكبر احتياطيات البترول والغاز والمياه العذبة في العالم؟' },
  'd2-u6-l1-hill-ruben': { lessonId: 'd2-u6-l1-hill-ruben', fichier: 'lecon_d2_u6_hill_ruben.html', question: 'ما شروط انطلاق O₂ في الصانعة الخضراء؟ وما مصدره الحقيقي: الماء أم CO₂؟' },
  'd2-u6-l2-jagendorf': { lessonId: 'd2-u6-l2-jagendorf', fichier: 'lecon_d2_u6_jagendorf.html', question: 'ما الشرط الفيزيائي المباشر الضروري لفسفرة ADP + Pi إلى ATP على الكرية المذنّبة؟' },
  'd2-u6-l3-calvin': { lessonId: 'd2-u6-l3-calvin', fichier: 'lecon_d2_u6_calvin.html', question: 'ما المركّبات الوسيطة التي تشكّل مسار دمج CO₂ في حلقة كالفن؟' },
  'd2-u7-l1-mitchell-racker': { lessonId: 'd2-u7-l1-mitchell-racker', fichier: 'lecon_d2_u7_mitchell_racker.html', question: 'كيف يُستثمَر انتقال الإلكترونات عبر السلسلة التنفّسية في تركيب ATP؟' },
  'd3-u11-l1-migmatite': { lessonId: 'd3-u11-l1-migmatite', fichier: 'lecon_d3_u11_migmatite.html', question: 'كيف يؤدّي التصادم القاري إلى تضخّم القشرة القارية وتشكّل صخر المغماتيت؟' },
};

// رابط الدرس (مع تفعيل الفصل الصحيح عبر #hash)
export function urlLecon(lessonId: string): string {
  const l = LECONS_PASSIVES[lessonId];
  if (!l) return '';
  // BASE_URL évite les 404 lorsque l'application est servie sous un sous-chemin.
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  return `${base}lecons/${l.fichier}${l.chapitre ? '#' + l.chapitre : ''}`;
}

// هل لهذا الدرس محتوى نصّي تفاعلي؟
export function aContenuLecon(lessonId: string): boolean {
  return Boolean(LECONS_PASSIVES[lessonId]);
}

// سؤال الدرس (الإشكالية المحفّزة)
export function questionLecon(lessonId: string): string {
  return LECONS_PASSIVES[lessonId]?.question ?? '';
}
