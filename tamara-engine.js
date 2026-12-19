/* Tamara Decision Engine (browser + Node via module.exports)
 * Powers SIBAQ (سباق) assistants. Everything runs on the device:
 * no network calls, no hidden fallback values, numbers per the locked spec
 * docs/specs/sibaq-test-fixes/DESIGN_SPEC.md.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TamaraEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const ASSISTANTS = [
    {
      id: "abu-elhesba",
      icon: '<svg viewBox="0 0 24 24" width="__S__" height="__S__" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg>',
      name: "محلل الأرباح",
      role: "مساعد الأرقام والمحاكاة",
      color: "#0B6B53",
      tint: "#DDF0E7",
      tagline: "بيحسب القرار بالأرقام قبل ما تاخده",
      belief: "«الأرقام ما بتكدبش، بس لازم تتحسب صح قبل ما تدفع جنيه أو تغيّر سعر.»",
      sampleQuestion: "لو عملت خصم 20% لمدة أسبوع، هكسب ولا هخسر؟",
      defaultView: "simulation",
      tools: [
        { id: "sim-price", name: "محاكاة تغيير السعر", desc: "يحسبلك سيناريو محافظ ومتفائل للربح والإيراد في 28 يوم" },
        { id: "sim-discount", name: "حاسبة العروض والخصومات", desc: "يقولك محتاج تبيع كام قطعة زيادة عشان العرض ما ياكلش ربحك" },
        { id: "sim-breakeven", name: "نقطة التعادل", desc: "يحددلك أقل مبيعات يومية وشهرية تغطي مصاريف محلك" }
      ]
    },
    {
      id: "mizan-elseer",
      icon: '<svg viewBox="0 0 24 24" width="__S__" height="__S__" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><path d="M7.5 7.5h.01"/></svg>',
      name: "خبير التسعير",
      role: "تسعير المنتجات وحماية هامش الربح",
      color: "#C47D12",
      tint: "#FBF1D9",
      tagline: "بيدوّر معاك على السعر اللي الزبون يقبله ويكسبك",
      belief: "«السعر الصح مش الأرخص ولا الأغلى — ده السعر اللي الزبون يدفعه وهو حاسس إنه كسبان.»",
      sampleQuestion: "الجاكيت الجديد تكلفته 420 جنيه، أسعّره بكام؟",
      defaultView: "frameworks",
      defaultFramework: "price_range",
      tools: [
        { id: "fw-price-range", name: "نطاق السعر المقبول", desc: "يطلعلك السعر الأمثل بين الرخيص المشكوك فيه والغالي المنفّر" },
        { id: "tool-new-price", name: "تسعير منتج جديد", desc: "يحسبلك 3 شرائح تسعير بهامش ربح آمن حسب السوق" },
        { id: "tool-margin", name: "فحص هامش الربح", desc: "يكشفلك المنتجات اللي بتبيع كتير بس هامشها ضعيف" }
      ]
    },
    {
      id: "elkashaf",
      icon: '<svg viewBox="0 0 24 24" width="__S__" height="__S__" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
      name: "محلل الأداء",
      role: "مساعد التحليل والتشخيص",
      color: "#1B6B85",
      tint: "#DCEEF4",
      tagline: "بيوريك محلك من فوق: إيه الشايل وإيه التقيل",
      belief: "«لما تشوف الصورة من فوق، بتكتشف إن 20% من شغلك شايلين 80% من ربحك.»",
      sampleQuestion: "إيه المنتجات اللي شايلة المحل وإيه اللي معطّل الفلوس؟",
      defaultView: "frameworks",
      defaultFramework: "swot",
      tools: [
        { id: "fw-swot", name: "نقط القوة والضعف (SWOT)", desc: "كارت مرتب بمصادر واضحة لكل بند وتحديد التقديرات" },
        { id: "fw-pareto", name: "تحليل 80/20 للمنتجات", desc: "يرتّبلك منتجاتك ويكشفلك إيه اللي شايل الإيراد والربح" },
        { id: "tool-leak", name: "كشف تسريب الأرباح", desc: "يطلعلك فين الفلوس بتتسرب في المخزون أو المصاريف" }
      ]
    },
    {
      id: "elmostashar",
      icon: '<svg viewBox="0 0 24 24" width="__S__" height="__S__" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
      name: "مستشار القرارات",
      role: "مقارنة الاختيارات وتقييم المخاطر",
      color: "#6A4799",
      tint: "#EDE6F7",
      tagline: "بيرتّب اختياراتك ويدوّر على اللي ممكن يبوّظ الخطة",
      belief: "«القرار الكبير مش محتاج حماس — محتاج ورقة وقلم وخطّة بديلة لو حصل مفاجأة.»",
      sampleQuestion: "أفتح فرع تاني ولا أوسّع المحل الحالي ولا أركز أونلاين؟",
      defaultView: "frameworks",
      defaultFramework: "decision_matrix",
      tools: [
        { id: "fw-matrix", name: "مصفوفة القرار الموزونة", desc: "يقارن بين 3 اختيارات بالأوزان ويطلعلك الأنسب بالأرقام" },
        { id: "fw-premortem", name: "ما قبل الفشل (Pre-Mortem)", desc: "يتخيل إيه اللي ممكن يبوّظ المشروع ويحطلك خطة حماية قبل ما تبدأ" },
        { id: "tool-expand", name: "جاهزية التوسع", desc: "يقيس هل الكاش والمبيعات تسمح بالتوسع دلوقتي ولا تستنى" }
      ]
    },
    {
      id: "sanea-elorood",
      icon: '<svg viewBox="0 0 24 24" width="__S__" height="__S__" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 15-6v14L3 13z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
      name: "مسؤول التسويق",
      role: "العروض والحملات وجذب الزباين",
      color: "#C2552D",
      tint: "#FAE8E0",
      tagline: "بيصمم عروض وحملات تجيب زبون جديد من غير ما تاكل ربحك",
      belief: "«العرض الشاطر مش اللي يكسّر السعر — اللي يخلي الزبون يشتري قطعتين بدل واحدة.»",
      sampleQuestion: "اعملّي عرض لآخر الأسبوع يحرّك الجواكيت الراكدة من غير خسارة",
      defaultView: "home",
      tools: [
        { id: "tool-offer", name: "تصميم عرض موسمي رابح", desc: "باقات (اشتري 2 وخد خصم على التانية) تحافظ على هامشك" },
        { id: "tool-post", name: "إعلان فيسبوك وإنستجرام", desc: "نص إعلان جاهز باللهجة المصرية + خطاف قوي للزبون" },
        { id: "tool-clearance", name: "خطة تصفية الراكد", desc: "تسييل البضاعة البطيئة بسرعة وبأقل تنازل في السعر" }
      ]
    },
    {
      id: "modir-elmabeat",
      icon: '<svg viewBox="0 0 24 24" width="__S__" height="__S__" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5.1A8 8 0 1 1 21 12z"/></svg>',
      name: "مسؤول مبيعات واتساب",
      role: "الرد على العملاء وإتمام البيع",
      color: "#227A4B",
      tint: "#DCF3E6",
      tagline: "بيحول رسائل واستفسارات واتساب لطلبات مؤكدة",
      belief: "«الزبون اللي بيسأل بكام جاهز يشتري — الفرق كله في الرد الذكي والمتابعة.»",
      sampleQuestion: "الزبون قالي السعر غالي شوية، أرد عليه على واتساب إزاي؟",
      defaultView: "whatsapp",
      tools: [
        { id: "tool-objection", name: "ردود ذكية على الاعتراضات", desc: "ردود جاهزة لـ (غالي / هفكر / هشوف مكان تاني) بأسلوب شيك" },
        { id: "tool-followup", name: "رسالة متابعة بعد الاستفسار", desc: "ترجّع العميل اللي سأل ومشى من غير ما تضايقه" },
        { id: "tool-upsell", name: "سكريبت البيع الإضافي", desc: "تزود قيمة الفاتورة بمنتج مكمل مناسب لطلب العميل" }
      ]
    }
  ];

  const FRAMEWORKS = [
    { id: "swot", name: "نقط القوة والضعف", questions: "لحد 5 أسئلة", assistantId: "elkashaf", assistantName: "محلل الأداء", desc: "صورة كاملة لمحلك بمصادر واضحة لكل نقطة وتنبيه على التقديرات" },
    { id: "breakeven", name: "نقطة التعادل", questions: "لحد 3 أسئلة", assistantId: "abu-elhesba", assistantName: "محلل الأرباح", desc: "تعرف تبيع كام قطعة في اليوم والشهر عشان تغطي كل مصاريفك" },
    { id: "price_range", name: "نطاق السعر المقبول", questions: "لحد 4 أسئلة", assistantId: "mizan-elseer", assistantName: "خبير التسعير", desc: "تحدد السعر اللي يكسبك وما يطفّشش الزبون" },
    { id: "decision_matrix", name: "مصفوفة القرار", questions: "لحد 4 أسئلة", assistantId: "elmostashar", assistantName: "مستشار القرارات", desc: "تقارن بين اختياراتك الكبيرة بدرجات وأوزان واضحة" },
    { id: "pareto", name: "تحليل 80/20", questions: "سؤال واحد", assistantId: "elkashaf", assistantName: "محلل الأداء", desc: "تكشف المنتجات القليلة اللي شايلة أغلب مكسب محلك" },
    { id: "premortem", name: "ما قبل الفشل", questions: "لحد 3 أسئلة", assistantId: "elmostashar", assistantName: "مستشار القرارات", desc: "تشوف إيه اللي ممكن يبوّظ خطتك قبل ما تصرف جنيه وتأمن نفسك" }
  ];

  const PLAN_PRICE_EGP = 936;
  const PLAN_PERIOD_DAYS = 28;

  const DEFAULT_SHOP = {
    name: "محل نور",
    industry: "ملابس كاجوال — شبرا",
    isDemo: true,
    product: "التيشيرت القطن",
    currentPrice: 250,
    newPrice: 275,
    unitCost: 150,
    units56Days: 560,
    fixedCostsMonthly: 35000
  };

  const NOUR_PARETO_LINES = [
    "تيشيرت قطن: 140000",
    "بنطلون جينز: 62000",
    "قميص كتان: 28000",
    "شورت صيفي: 12000",
    "إكسسوارات: 8000"
  ];

  const TAMARA_GUIDE = {
    id: "tamara",
    name: "تمارة",
    role: "بتوجّهك للأداة المناسبة",
    color: ASSISTANTS[0].color,
    tint: ASSISTANTS[0].tint,
    icon: ASSISTANTS[0].icon
  };

  // Field titles shared by the simulator, the breakeven framework and the shop form (3-س).
  const LABELS = {
    shopName: "اسم محلك أو مشروعك",
    product: "اسم المنتج",
    currentPrice: "السعر دلوقتي (جنيه)",
    newPrice: "السعر الجديد (جنيه)",
    unitCost: "تكلفة القطعة (جنيه)",
    units56Days: "مبيعات آخر 56 يوم (قطعة)",
    fixedCostsMonthly: "مصاريف ثابتة في الشهر (جنيه)",
    days: "أيام العرض",
    discountPct: "نسبة الخصم (%)",
    k: "نسبة خصم التانية (%)"
  };

  // Framework form fields. Labels double as the question text in "جبتي الكلام ده منين؟".
  const FRAMEWORK_FIELDS = {
    swot: [
      { name: "strength", label: "نقطة قوة الزباين بيشكروا فيها", q: 2 },
      { name: "weakness", label: "نقطة ضعف مضايقاك في المحل", q: 3 },
      { name: "opportunity", label: "فرصة شايفها قدامك", q: 4 },
      { name: "threat", label: "أكبر تهديد أو منافس", q: 5 }
    ],
    price_range: [
      { name: "product", label: LABELS.product },
      { name: "a", label: "سعر رخيص أوي يشكك في الجودة (جنيه)", numeric: true, half: true },
      { name: "b", label: "سعر يحسه صفقة (جنيه)", numeric: true, half: true },
      { name: "c2", label: "سعر غالي بس يشتري (جنيه)", numeric: true, half: true },
      { name: "d", label: "سعر غالي لدرجة إنه يمشي (جنيه)", numeric: true, half: true }
    ],
    decision_matrix: [
      { name: "opt1", label: "الاختيار الأول" },
      { name: "opt2", label: "الاختيار التاني" },
      { name: "opt3", label: "الاختيار التالت (اختياري)" },
      { name: "crit1", label: "المعيار الأول", half: true },
      { name: "crit2", label: "المعيار التاني", half: true },
      { name: "crit3", label: "المعيار التالت (اختياري)" },
      { name: "w1", label: "أهمية المعيار الأول (1–5)", numeric: true, half: true },
      { name: "w2", label: "أهمية المعيار التاني (1–5)", numeric: true, half: true },
      { name: "w3", label: "أهمية المعيار التالت (1–5)", numeric: true, half: true },
      { name: "s11", label: "درجة الاختيار الأول في المعيار الأول", numeric: true, half: true, before: "الدرجات من 1 لـ 5: 5 = الأحسن ليك في المعيار ده" },
      { name: "s12", label: "درجة الاختيار الأول في المعيار التاني", numeric: true, half: true },
      { name: "s13", label: "درجة الاختيار الأول في المعيار التالت", numeric: true, half: true },
      { name: "s21", label: "درجة الاختيار التاني في المعيار الأول", numeric: true, half: true },
      { name: "s22", label: "درجة الاختيار التاني في المعيار التاني", numeric: true, half: true },
      { name: "s23", label: "درجة الاختيار التاني في المعيار التالت", numeric: true, half: true },
      { name: "s31", label: "درجة الاختيار التالت في المعيار الأول", numeric: true, half: true },
      { name: "s32", label: "درجة الاختيار التالت في المعيار التاني", numeric: true, half: true },
      { name: "s33", label: "درجة الاختيار التالت في المعيار التالت", numeric: true, half: true }
    ],
    pareto: [
      { name: "productsText", label: "اكتب كل منتج ومبيعاته في سطر (مثال: منتج: المبلغ)", textarea: true }
    ],
    breakeven: [
      { name: "product", label: LABELS.product },
      { name: "currentPrice", label: LABELS.currentPrice, numeric: true, half: true },
      { name: "fixedCostsMonthly", label: LABELS.fixedCostsMonthly, numeric: true, half: true },
      { name: "unitCost", label: LABELS.unitCost, numeric: true }
    ],
    premortem: [
      { name: "plan", label: "الخطة" },
      { name: "reason1", label: "افترض إن الخطة فشلت بعد 3 شهور: إيه أكتر سبب تتوقعه؟", q: 2 },
      { name: "reason2", label: "فيه سبب تاني؟", q: 3 }
    ]
  };

  const QUESTION_TEXT = {
    price_range_q2: "الأسعار الأربعة من إحساسك بالزباين",
    matrix_q3: "أهمية كل معيار",
    matrix_q4: "درجة كل اختيار في كل معيار"
  };

  const WEAK_LINES = [
    "خلي بالك: الدليل هنا قليل، الأحسن تتأكد قبل ما تاخد قرار",
    "تقدر تتأكد من مصدر رسمي أو من بيانات محلك"
  ];

  const ESTIMATE_NOTE = "البنود اللي عليها «تقدير — محتاج تأكيد» اقتراحات عامة من تمارة ومحتاجة تأكيدك.";
  const DECISION_YOURS = "والقرار في الآخر ليك.";

  // ---------------------------------------------------------------- helpers

  function fmt(n) {
    if (!Number.isFinite(n)) return "0";
    const r = Math.round(n);
    return (r === 0 ? 0 : r).toLocaleString("en-US");
  }

  function pct(n) {
    if (!Number.isFinite(n)) return "0%";
    return (n >= 0 ? "+" : "") + n.toFixed(1).replace(/\.0$/, "") + "%";
  }

  function getAssistant(id) {
    return ASSISTANTS.find(function (a) { return a.id === id; }) || ASSISTANTS[0];
  }

  function normalizeText(s) {
    let t = String(s == null ? "" : s);
    t = t.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    t = t.replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    t = t.replace(/(\d)[,\u066C](?=\d)/g, "$1");
    t = t.replace(/\u066B/g, ".").replace(/\u066A/g, "%");
    t = t.replace(/[\u064B-\u065F\u0670\u0640]/g, "");
    t = t.replace(/[\u0623\u0625\u0622]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647");
    return t;
  }

  function str(v) {
    return v == null ? "" : String(v).trim();
  }

  // null / undefined / "" / NaN all mean "missing" (3-س).
  function toNum(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === "string") {
      if (!v.trim()) return null;
      v = Number(normalizeText(v.trim()));
    }
    const n = Number(v);
    return Number.isNaN(n) ? null : n;
  }

  function sameProduct(a, b) {
    const x = normalizeText(str(a));
    return x !== "" && x === normalizeText(str(b));
  }

  function isInt(n) {
    return Number.isInteger(n);
  }

  // Each check: [kind, value, label, extra]. Returns the first error message or null.
  function firstError(checks) {
    for (let i = 0; i < checks.length; i++) {
      const kind = checks[i][0];
      const v = checks[i][1];
      const label = checks[i][2];
      const extra = checks[i][3];
      if (kind === "text") {
        if (!str(v)) return "اكتب " + label;
        continue;
      }
      if (kind === "optNonNegInt" && v === null) continue;
      if (v === null) return "اكتب " + label;
      if (kind === "pos" && !(v > 0)) return label + " لازم يكون رقم أكبر من صفر";
      if (kind === "nonneg" && !(v >= 0)) return label + " لازم يكون صفر أو أكتر";
      if (kind === "nonnegInt" || kind === "optNonNegInt") {
        if (!(v >= 0)) return label + " لازم يكون صفر أو أكتر";
        if (!isInt(v)) return label + " لازم يكون رقم صحيح";
      }
      if (kind === "range" && !(v >= extra.min && v <= extra.max)) return extra.msg;
    }
    return null;
  }

  function fail(msg) {
    return { ok: false, error: msg };
  }

  // ------------------------------------------------- confidence, tags, days

  function sourcesWord(n) {
    if (n === 1) return "مصدر واحد";
    if (n === 2) return "مصدرين";
    if (n <= 10) return n + " مصادر";
    return n + " مصدر";
  }

  function assumptionsWord(a) {
    if (a === 0) return "من غير افتراضات";
    if (a === 1) return "افتراض واحد";
    if (a === 2) return "افتراضين";
    if (a <= 10) return a + " افتراضات";
    return a + " افتراض";
  }

  function uniqueSources(sources) {
    const seen = {};
    const out = [];
    (sources || []).forEach(function (s) {
      if (!s || (s.type !== "S" && s.type !== "O")) return;
      if (seen[s.key]) return;
      seen[s.key] = true;
      out.push(s);
    });
    return out;
  }

  function confidenceGrade(sources, assumptionsCount) {
    const uniq = uniqueSources(sources);
    const A = Number(assumptionsCount) || 0;
    const N = uniq.length;
    const P = uniq.reduce(function (t, s) { return t + (s.type === "S" ? 3 : 2); }, 0);
    const hasS = uniq.some(function (s) { return s.type === "S"; });
    let level;
    if (P < 3 || (A >= 3 && !hasS)) level = "ضعيفة";
    else if (P >= 6 && A <= 2 && hasS) level = "عالية";
    else level = "متوسطة";
    const label = N === 0
      ? "الثقة: ضعيفة — من غير مصادر، والدليل هنا قليل"
      : "الثقة: " + level + " — مبنية على " + sourcesWord(N) + " و" + assumptionsWord(A);
    return {
      level: level,
      N: N,
      P: P,
      A: A,
      label: label,
      weakLines: level === "ضعيفة" ? WEAK_LINES.slice() : []
    };
  }

  function tagItem(refs) {
    const list = refs || [];
    if (!list.length) return "تقدير — محتاج تأكيد";
    if (list.some(function (r) { return r.type === "O" || r.type === "L"; })) return "من كلامك";
    return "من بيانات محلك";
  }

  function formatDays(d) {
    if (d === 1) return "يوم عرض واحد";
    if (d === 2) return "يومين عرض";
    if (d >= 3 && d <= 10) return d + " أيام عرض";
    return d + " يوم عرض";
  }

  // One provenance line per counted source (3-ج2).
  function sourceLine(ref, ctx) {
    const c = ctx || {};
    if (ref.type === "S") {
      if (ref.key === "sales") {
        return c.paretoCard ? "بيانات محلك: مبيعات المنتجات اللي كتبتها" : "بيانات محلك: مبيعات " + c.product + " في آخر 56 يوم";
      }
      if (ref.key === "prices") return "بيانات محلك: سعر " + c.product;
      if (ref.key === "costs") return "بيانات محلك: تكلفة " + c.product;
    }
    if (ref.key === "owner_price") return "كلامك: السعر";
    if (ref.key === "owner_cost") return "كلامك: التكلفة";
    if (ref.key === "owner_sales") return "كلامك: المبيعات";
    if (ref.key === "owner_fixed") return "كلامك: المصاريف الثابتة في الشهر";
    return "كلامك: " + ((c.questions && c.questions[ref.key]) || ref.key);
  }

  function sourceLines(refs, ctx) {
    return uniqueSources(refs).map(function (r) { return sourceLine(r, ctx); });
  }

  function item(text, refs) {
    return { text: text, refs: refs, tag: tagItem(refs) };
  }

  // S when the form's product and value match the saved shop data, otherwise O (3-ب).
  function fieldRef(kind, value, product, saved) {
    const savedValue = saved ? { sales: saved.units56Days, prices: saved.currentPrice, costs: saved.unitCost }[kind] : undefined;
    if (saved && sameProduct(product, saved.product) && savedValue !== undefined && savedValue !== null && Number(value) === Number(savedValue)) {
      return { type: "S", key: kind };
    }
    return { type: "O", key: { sales: "owner_sales", prices: "owner_price", costs: "owner_cost" }[kind] };
  }

  function roundStar(v) {
    const p = v * 100;
    return p >= 1 ? Math.round(p) : Math.round(p * 10) / 10;
  }

  // Lower profit = محافظ; ties by revenue then units; all equal -> the pessimistic one + note (3-ز).
  function pickConservative(pess, other) {
    const keys = ["profit", "revenue", "units"];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (pess[k] !== other[k]) return pess[k] < other[k] ? [pess, other, false] : [other, pess, false];
    }
    return [pess, other, true];
  }

  // ----------------------------------------------------------- reading (3-هـ)

  const GENERIC_WORDS = ["السعر", "الجديد", "الجديده", "المحل", "الزبون", "المنتج", "الحالي", "الكل", "الي", "الاقل", "الاكتر", "الزباين", "الناس", "اللي"];

  const ROUTE_ASSISTANT = {
    price: "abu-elhesba",
    offer: "abu-elhesba",
    breakeven: "abu-elhesba",
    price_range: "mizan-elseer",
    pareto: "elkashaf",
    matrix: "elmostashar",
    marketing: "sanea-elorood",
    wa_sales: "modir-elmabeat",
    general: null
  };

  function stripTrail(w) {
    return String(w).replace(/[؟?!.،,]+$/, "");
  }

  function hasAny(text, words) {
    return words.some(function (w) { return text.indexOf(w) !== -1; });
  }

  function wordAlone(text, w) {
    return new RegExp("(^|[^\\u0621-\\u064A])" + w + "(?=$|[^\\u0621-\\u064A])").test(text);
  }

  function routeOf(norm) {
    const t = norm.replace(/[0-9]/g, "");
    if (hasAny(t, ["تكلفته", "تكلفتها", "منتج جديد", "اسعر", "تسعير"])) return "price_range";
    if (hasAny(t, ["خصم", "تخفيض", "التانيه ب", "الثانيه ب"])) return "offer";
    if (t.indexOf("سعر") !== -1 && hasAny(t, ["ارفع", "رفعت", "زودت", "ازود", "نزلت", "انزل", "غيرت", "اغير"])) return "price";
    if (hasAny(t, ["تعادل", "اغطي مصاريف"])) return "breakeven";
    if (hasAny(t, ["واتساب", "غالي", "الزبون قال"])) return "wa_sales";
    if (hasAny(t, ["اعلان", "حمله", "بوست", "تسويق", "عرض", "راكد"])) return "marketing";
    if (hasAny(t, ["فرع", "اوسع", "افتح", "خطه", "مخاطره"]) || t.indexOf(" ولا ") !== -1) return "matrix";
    if (hasAny(t, ["شايل", "قوه", "ضعف", "اكتر منتج", "منتجات"]) || norm.indexOf("80/20") !== -1) return "pareto";
    return "general";
  }

  function wordTokens(raw) {
    return String(raw).split(/\s+/).map(function (w) {
      return { orig: w, norm: normalizeText(w) };
    }).filter(function (t) { return t.norm !== ""; });
  }

  function parseQuestion(text, shop) {
    const s = shop || {};
    const raw = String(text == null ? "" : text);
    const norm = normalizeText(raw);
    const route = routeOf(norm);

    // new price: first standalone "ل" / "الي" directly followed by a number
    let newPrice = null;
    const marker = /(^|\s)(ل|الي)(?=\s|\d)/g;
    let m;
    while ((m = marker.exec(norm)) !== null) {
      const after = norm.slice(m.index + m[0].length).match(/^\s*(\d+(?:\.\d+)?)/);
      if (after) { newPrice = Number(after[1]); break; }
    }

    let offerType = null;
    let discountPct = null;
    let k = null;
    if (route === "offer") {
      offerType = hasAny(norm, ["التانيه ب", "الثانيه ب"]) ? "second" : "percent";
      if (offerType === "percent") {
        const dm = norm.match(/(\d+(?:\.\d+)?)\s*(?:%|في الميه)/);
        discountPct = dm ? Number(dm[1]) : null;
      } else {
        const km = norm.match(/(\d+(?:\.\d+)?)\s*%/);
        if (km) k = Number(km[1]);
        else if (hasAny(norm, ["ببلاش", "مجانا", "مجاني"])) k = 100;
      }
    }

    let days = null;
    const dayNum = norm.match(/(\d+(?:\.\d+)?)\s*(?:يوم|ايام)/);
    if (dayNum) {
      days = Number(dayNum[1]);
    } else {
      const words = [["يومين", 2], ["اسبوعين", 14], ["اسبوع", 7], ["شهرين", 56], ["شهر", 28]];
      for (let i = 0; i < words.length; i++) {
        if (wordAlone(norm, words[i][0])) { days = words[i][1]; break; }
      }
    }
    const daysAssumed = days === null;
    if (daysAssumed) days = 7;

    const shopNorm = normalizeText(str(s.product));
    const shopFirst = shopNorm.split(/\s+/)[0] || "";
    const tokens = wordTokens(raw);

    let otherProduct = null;
    for (let i = 0; i < tokens.length - 1 && otherProduct === null; i++) {
      const t = tokens[i].norm;
      if (!(t.slice(-3) === "سعر" || t.slice(-3) === "علي")) continue;
      const w = stripTrail(tokens[i + 1].norm);
      if (w.indexOf("ال") !== 0 || GENERIC_WORDS.indexOf(w) !== -1) continue;
      const same = shopNorm !== "" && (shopNorm.indexOf(w) !== -1 || (shopFirst !== "" && w.indexOf(shopFirst) !== -1));
      if (!same) otherProduct = stripTrail(tokens[i + 1].orig);
    }

    let pricingProduct = null;
    if (shopNorm !== "" && norm.indexOf(shopNorm) !== -1) {
      pricingProduct = str(s.product);
    } else {
      for (let j = 0; j < tokens.length; j++) {
        const w = stripTrail(tokens[j].norm);
        if (w.indexOf("ال") === 0 && w.length > 3 && GENERIC_WORDS.indexOf(w) === -1) {
          pricingProduct = stripTrail(tokens[j].orig);
          break;
        }
      }
    }
    if (!pricingProduct) pricingProduct = "المنتج ده";

    return {
      route: route,
      assistantId: ROUTE_ASSISTANT[route],
      newPrice: newPrice,
      offerType: offerType,
      discountPct: discountPct,
      k: k,
      days: days,
      daysAssumed: daysAssumed,
      otherProduct: otherProduct,
      pricingProduct: pricingProduct
    };
  }

  function classifyQuestion(text, savedShop) {
    return parseQuestion(text, savedShop).assistantId;
  }

  // ------------------------------------------------------------ simulation

  const SALES_ZERO = "المنتج ده ما اتباعش في آخر 8 أسابيع";

  function simPriceChange(inp) {
    const product = str(inp.product);
    const p0 = toNum(inp.currentPrice);
    const p1 = toNum(inp.newPrice);
    const c = toNum(inp.unitCost);
    const u56 = toNum(inp.units56Days);
    const err = firstError([
      ["text", product, LABELS.product],
      ["pos", p0, LABELS.currentPrice],
      ["pos", p1, LABELS.newPrice],
      ["nonneg", c, LABELS.unitCost],
      ["nonnegInt", u56, LABELS.units56Days]
    ]);
    if (err) return fail(err);

    const Q0 = Math.round(u56 * 28 / 56);
    if (Q0 === 0) return fail(SALES_ZERO);
    const x = p1 / p0 - 1;
    if (x === 0) return fail("السعر الجديد زي الحالي");
    if (x < -0.5 || x > 1) return fail("التغيير ده كبير على الحساب ده (المسموح من −50% لـ +100%). جرّب رقم تاني.");

    function scen(e) {
      const Q1 = Math.max(0, Math.round(Q0 * (1 + e * x)));
      return { e: e, units: Q1, revenue: p1 * Q1, profit: (p1 - c) * Q1 };
    }
    const now = { units: Q0, revenue: p0 * Q0, profit: (p0 - c) * Q0 };
    const picked = pickConservative(scen(-1.5), scen(-0.5));
    const cons = picked[0];
    const opt = picked[1];

    let verdict;
    let vStar = null;
    if (p1 <= c) {
      verdict = "السعر الجديد أقل من تكلفتك أو قدها، كل وحدة مش هتكسبك";
    } else if (p0 <= c) {
      verdict = "السعر الحالي مش مغطي تكلفتك، والسعر الجديد بيكسبك في كل وحدة";
    } else if (x > 0) {
      vStar = roundStar(1 - (p0 - c) / (p1 - c));
      verdict = "رفع السعر مكسب ليك طالما مبيعات " + product + " ما نزلتش أكتر من " + vStar + "%";
    } else {
      vStar = roundStar((p0 - c) / (p1 - c) - 1);
      verdict = "خفض السعر مكسب ليك بس لو المبيعات زادت " + vStar + "% على الأقل";
    }

    const assumptions = x > 0
      ? "كل زيادة 10% في السعر بتقلل المبيعات من 5% لـ 15%، و" + product + " ما بيأثرش على مبيعات منتجاتك التانية."
      : "كل تخفيض 10% في السعر بيزوّد المبيعات من 5% لـ 15%، و" + product + " ما بيأثرش على مبيعات منتجاتك التانية.";

    const refs = [fieldRef("sales", u56, product, inp.savedShop), fieldRef("prices", p0, product, inp.savedShop), fieldRef("costs", c, product, inp.savedShop)];

    return {
      ok: true,
      mode: "price_change",
      assistantId: "abu-elhesba",
      assistantName: "محلل الأرباح",
      product: product,
      title: "لو غيّرت سعر " + product + " من " + fmt(p0) + " لـ " + fmt(p1) + " جنيه (" + pct(x * 100) + ")",
      subtitle: "النتيجة المتوقعة في 28 يوم",
      inputsSummary: [
        { label: "السعر دلوقتي", value: fmt(p0) + " جنيه" },
        { label: "السعر الجديد", value: fmt(p1) + " جنيه (" + pct(x * 100) + ")" },
        { label: "تكلفة القطعة", value: fmt(c) + " جنيه" },
        { label: "مبيعات آخر 56 يوم", value: fmt(u56) + " قطعة" }
      ],
      columns: ["دلوقتي", "محافظ", "متفائل"],
      rows: [
        { label: "قطع", values: [now.units, cons.units, opt.units] },
        { label: "الإيراد", values: [now.revenue, cons.revenue, opt.revenue] },
        { label: "الربح", values: [now.profit, cons.profit, opt.profit], highlight: true }
      ],
      scenarios: { now: now, conservative: cons, optimistic: opt },
      calc: { Q0: Q0, x: x, vStar: vStar },
      footnote: "المبالغ بالجنيه المصري. «دلوقتي» = " + fmt(u56) + " قطعة في 56 يوم، يعني " + fmt(Q0) + " قطعة في 28 يوم.",
      note: picked[2] ? "السيناريوهين طلعوا زي بعض" : "",
      assumptions: assumptions,
      verdict: verdict,
      confidence: confidenceGrade(refs, 2),
      sources: sourceLines(refs, { product: product })
    };
  }

  function simDiscount(inp) {
    const product = str(inp.product);
    const second = inp.offerType === "second";
    const p0 = toNum(inp.currentPrice);
    const c = toNum(inp.unitCost);
    const u56 = toNum(inp.units56Days);
    const D = toNum(inp.days);
    const dPct = toNum(inp.discountPct);
    const k = toNum(inp.k);
    const checks = [
      ["text", product, LABELS.product],
      ["pos", p0, LABELS.currentPrice],
      ["range", D, LABELS.days, { min: 1, max: 28, msg: "أيام العرض من 1 لـ 28" }]
    ];
    if (second) checks.push(["range", k, LABELS.k, { min: 10, max: 100, msg: "نسبة خصم التانية من 10% لـ 100%" }]);
    else checks.push(["range", dPct, LABELS.discountPct, { min: 5, max: 70, msg: "نسبة الخصم لازم تبقى من 5% لـ 70%" }]);
    checks.push(["nonneg", c, LABELS.unitCost]);
    checks.push(["nonnegInt", u56, LABELS.units56Days]);
    const err = firstError(checks);
    if (err) return fail(err);

    const Q0 = Math.round(u56 * 28 / 56);
    if (Q0 === 0) return fail(SALES_ZERO);
    const d = second ? k / 200 : dPct / 100;
    const Qd = Math.round(Q0 * D / 28);
    if (Qd === 0) return fail("أيام العرض قليلة على مبيعات المنتج ده: مفيش ولا قطعة متوقعة في الفترة دي");
    const pd = p0 * (1 - d);
    const Gd = (p0 - c) * Qd;
    const base = { units: Qd, revenue: p0 * Qd, profit: Gd };

    function scen(u) {
      const Qp = Math.round(Qd * (1 + u));
      const Gp = (pd - c) * Qp;
      return { u: u, units: Qp, revenue: pd * Qp, profit: Gp, deltaProfit: Gp - Gd };
    }
    const picked = pickConservative(scen(0.10), scen(0.40));
    const cons = picked[0];
    const opt = picked[1];

    const m = (p0 - c) / p0;
    let uStar = null;
    let verdict;
    if (m <= d) {
      verdict = "الخصم ده أكبر من هامشك أو قده، كل وحدة في العرض مش هتكسبك";
    } else {
      uStar = roundStar(d / (m - d));
      verdict = "العرض ده هياكل من هامشك إلا لو المبيعات في أيام العرض زادت " + uStar + "% على الأقل";
    }

    let assumptions = "العرض بيزوّد المبيعات في أيام العرض من 10% لـ 40%، و" + product + " ما بيأثرش على مبيعات منتجاتك التانية.";
    if (second) assumptions += " وافترضت إن كل اللي بيستفيد بالعرض بيشتري اتنين.";

    const refs = [fieldRef("sales", u56, product, inp.savedShop), fieldRef("prices", p0, product, inp.savedShop), fieldRef("costs", c, product, inp.savedShop)];
    const offerName = second ? "عرض «التانية بخصم " + fmtNum(k) + "%»" : "خصم " + fmtNum(dPct) + "%";

    return {
      ok: true,
      mode: "discount",
      assistantId: "abu-elhesba",
      assistantName: "محلل الأرباح",
      product: product,
      offerType: second ? "second" : "percent",
      days: D,
      title: "لو عملت " + offerName + " على " + product + " (" + formatDays(D) + ")",
      subtitle: "تأثير العرض على الربح في " + formatDays(D),
      inputsSummary: [
        { label: "السعر قبل العرض", value: fmt(p0) + " جنيه" },
        { label: second ? "متوسط سعر القطعة في العرض" : "السعر في العرض", value: fmt(pd) + " جنيه" },
        { label: "تكلفة القطعة", value: fmt(c) + " جنيه" },
        { label: "أيام العرض", value: formatDays(D) }
      ],
      columns: ["من غير عرض", "محافظ", "متفائل"],
      rows: [
        { label: "قطع", values: [base.units, cons.units, opt.units] },
        { label: "الإيراد", values: [base.revenue, cons.revenue, opt.revenue] },
        { label: "الربح", values: [base.profit, cons.profit, opt.profit], highlight: true },
        { label: "الفرق في الربح", values: [null, cons.deltaProfit, opt.deltaProfit] }
      ],
      scenarios: { base: base, conservative: cons, optimistic: opt },
      calc: { Q0: Q0, Qd: Qd, d: d, pd: pd, Gd: Gd, m: m, uStar: uStar },
      footnote: "المبالغ بالجنيه المصري. «من غير عرض» = مبيعاتك العادية في نفس الأيام: " + fmt(Qd) + " قطعة.",
      note: picked[2] ? "السيناريوهين طلعوا زي بعض" : "",
      assumptions: assumptions,
      verdict: verdict,
      confidence: confidenceGrade(refs, second ? 3 : 2),
      sources: sourceLines(refs, { product: product })
    };
  }

  function fmtNum(n) {
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
  }

  function simBreakeven(inp) {
    const product = str(inp.product);
    const p = toNum(inp.currentPrice);
    const F = toNum(inp.fixedCostsMonthly);
    const c = toNum(inp.unitCost);
    const u56 = toNum(inp.units56Days);
    const err = firstError([
      ["text", product, LABELS.product],
      ["pos", p, LABELS.currentPrice],
      ["pos", F, LABELS.fixedCostsMonthly],
      ["nonneg", c, LABELS.unitCost],
      ["optNonNegInt", u56, LABELS.units56Days]
    ]);
    if (err) return fail(err);

    const common = {
      ok: true,
      mode: "breakeven",
      assistantId: "abu-elhesba",
      assistantName: "محلل الأرباح",
      product: product,
      title: "نقطة التعادل لـ " + product,
      subtitle: "أقل مبيعات تغطي مصاريفك الثابتة في الشهر"
    };

    if (p <= c) {
      return Object.assign(common, {
        noBreakeven: true,
        items: [],
        calc: { BE: null, perDay: null, X: null, M: null },
        assumptions: "",
        verdict: "مفيش نقطة تعادل: كل وحدة بتبيعها بتخسرك",
        confidence: null,
        sources: []
      });
    }

    const saved = inp.savedShop;
    const BE = Math.ceil(F / (p - c));
    const perDay = Math.ceil(BE / 30);
    const fixedRef = { type: "O", key: "owner_fixed" };
    const priceRef = fieldRef("prices", p, product, saved);
    const costRef = fieldRef("costs", c, product, saved);
    const all = [fixedRef, priceRef, costRef];

    const items = [
      item("التكاليف الثابتة في الشهر: " + fmt(F) + " جنيه", [fixedRef]),
      item("مكسبك من الوحدة: " + fmt(p - c) + " جنيه", [priceRef, costRef]),
      item("لازم تبيع في الشهر: " + fmt(BE) + " قطعة", all),
      item("يعني في اليوم: " + fmt(perDay) + " قطعة", all)
    ];

    let X = null;
    let M = null;
    const refs = all.slice();
    if (saved && sameProduct(product, saved.product) && u56 !== null && u56 > 0) {
      X = Math.round(u56 * 28 / 56);
      M = Math.round(X * 30 / 28);
      const salesRef = fieldRef("sales", u56, product, saved);
      refs.push(salesRef);
      const status = M >= BE ? "واصل لنقطة التعادل" : "تحت نقطة التعادل بـ " + fmt(BE - M);
      items.push(item("إنت فين دلوقتي: بتبيع حوالي " + fmt(M) + " في الشهر، ونقطة التعادل " + fmt(BE) + " — " + status, all.concat([salesRef])));
    }

    return Object.assign(common, {
      noBreakeven: false,
      items: items,
      calc: { BE: BE, perDay: perDay, X: X, M: M },
      assumptions: "الشهر = 30 يوم.",
      verdict: "عشان تغطي مصاريفك الثابتة لازم تبيع " + fmt(BE) + " قطعة من " + product + " في الشهر، يعني " + fmt(perDay) + " في اليوم",
      confidence: confidenceGrade(refs, 1),
      sources: sourceLines(refs, { product: product })
    });
  }

  function runSimulation(input) {
    const inp = input || {};
    if (inp.mode === "discount") return simDiscount(inp);
    if (inp.mode === "breakeven") return simBreakeven(inp);
    return simPriceChange(inp);
  }

  // ------------------------------------------------------------ frameworks

  function fieldLabel(fwId, name) {
    const f = FRAMEWORK_FIELDS[fwId].find(function (x) { return x.name === name; });
    return f ? f.label : name;
  }

  function questionMap(fwId) {
    const out = {};
    FRAMEWORK_FIELDS[fwId].forEach(function (f) { if (f.q) out["q" + f.q] = f.label; });
    return out;
  }

  function frameworkMeta(id) {
    const fw = FRAMEWORKS.find(function (f) { return f.id === id; });
    return { frameworkId: id, assistantId: fw.assistantId, assistantName: fw.assistantName };
  }

  function flatten(sections) {
    return sections.reduce(function (all, s) { return all.concat(s.items); }, []);
  }

  function fwSwot(inp) {
    const answers = [
      { name: "strength", q: 2 },
      { name: "weakness", q: 3 },
      { name: "opportunity", q: 4 },
      { name: "threat", q: 5 }
    ].map(function (a) { return { q: a.q, text: str(inp[a.name]) }; });
    if (!answers.some(function (a) { return a.text; })) return fail("جاوب على سؤال واحد على الأقل");

    const saved = inp.savedShop || null;
    const refs = [];
    function userItems(a) {
      if (!a.text) return [];
      const r = { type: "O", key: "q" + a.q };
      refs.push(r);
      return [item(a.text, [r])];
    }
    const strengths = userItems(answers[0]);
    const u56 = saved ? toNum(saved.units56Days) : null;
    if (saved && u56 !== null && u56 > 0) {
      const salesRef = { type: "S", key: "sales" };
      refs.push(salesRef);
      strengths.push(item(str(saved.product) + ": اتباع منه " + fmt(u56) + " قطعة في آخر 56 يوم", [salesRef]));
    }
    const sections = [
      { heading: "نقط القوة", color: "#0B6B53", items: strengths },
      { heading: "نقط الضعف", color: "#B44C32", items: userItems(answers[1]).concat([item("الاعتماد على الكاش بس من غير إنستاباي أو محفظة بيضيّع جزء من البيع السريع", [])]) },
      { heading: "الفرص", color: "#1B6B85", items: userItems(answers[2]).concat([item("باقات موسمية وبيع عبر واتساب للعملاء اللي اشتروا قبل كده بتكلفة تسويق شبه صفر", [])]) },
      { heading: "التهديدات", color: "#A36B0D", items: userItems(answers[3]).concat([item("تغيّر أسعار الموردين والخامات ممكن يضغط هامش ربحك لو ما راجعتش الأسعار شهرياً", [])]) }
    ];
    return Object.assign(frameworkMeta("swot"), {
      ok: true,
      title: saved && str(saved.name) ? "نقط القوة والضعف: " + str(saved.name) : "نقط القوة والضعف",
      subtitle: "كارت تفكير مرتب — كل بند عليه مصدره بوضوح",
      sections: sections,
      items: flatten(sections),
      assumptions: ESTIMATE_NOTE,
      note: "",
      verdict: DECISION_YOURS,
      confidence: confidenceGrade(refs, 3),
      sources: sourceLines(refs, { product: saved ? str(saved.product) : "", questions: questionMap("swot") })
    });
  }

  function fwPriceRange(inp) {
    const product = str(inp.product);
    const a = toNum(inp.a);
    const b = toNum(inp.b);
    const c2 = toNum(inp.c2);
    const d = toNum(inp.d);
    const err = firstError([
      ["text", product, fieldLabel("price_range", "product")],
      ["num", a, fieldLabel("price_range", "a")],
      ["num", b, fieldLabel("price_range", "b")],
      ["num", c2, fieldLabel("price_range", "c2")],
      ["num", d, fieldLabel("price_range", "d")]
    ]);
    if (err) return fail(err);
    if (!(a > 0 && a < b && b < c2 && c2 < d)) return fail("الأسعار لازم تكون من الأقل للأعلى بالترتيب ده");

    const q2 = { type: "O", key: "q2" };
    const refs = [q2];
    const items = [
      item("أقل من " + fmt(a) + ": الزبون يشك في الجودة", [q2]),
      item("حوالين " + fmt(b) + ": صفقة", [q2]),
      item("حوالين " + fmt(c2) + ": غالي بس بيشتري", [q2]),
      item("أكتر من " + fmt(d) + ": الزبون بيمشي", [q2])
    ];
    const saved = inp.savedShop || null;
    if (saved && sameProduct(product, saved.product) && toNum(saved.currentPrice) !== null) {
      const X = toNum(saved.currentPrice);
      const pr = { type: "S", key: "prices" };
      refs.push(pr);
      const where = X < b ? "تحت النطاق" : X > c2 ? "فوق النطاق" : "جوه النطاق";
      items.push(item("سعرك الحالي " + fmt(X) + " جنيه: " + where, [q2, pr]));
    }
    const sections = [{ heading: "خريطة السعر حسب إحساسك بالزبون", color: "#C47D12", items: items }];
    return Object.assign(frameworkMeta("price_range"), {
      ok: true,
      title: "نطاق السعر المقبول: " + product,
      subtitle: "مبني على الأسعار الأربعة اللي كتبتها",
      sections: sections,
      items: items,
      assumptions: "",
      note: "ده إحساسك إنت مش دراسة سوق",
      verdict: "النطاق المقبول حسب إحساسك: من " + fmt(b) + " لـ " + fmt(c2) + " جنيه",
      confidence: confidenceGrade(refs, 0),
      sources: sourceLines(refs, { product: product, questions: { q2: QUESTION_TEXT.price_range_q2 } })
    });
  }

  function fwMatrix(inp) {
    const L = function (n) { return fieldLabel("decision_matrix", n); };
    const opts = [str(inp.opt1), str(inp.opt2), str(inp.opt3)];
    const crits = [str(inp.crit1), str(inp.crit2), str(inp.crit3)];
    const optCount = opts[2] ? 3 : 2;
    const critCount = crits[2] ? 3 : 2;
    const checks = [
      ["text", opts[0], L("opt1")],
      ["text", opts[1], L("opt2")],
      ["text", crits[0], L("crit1")],
      ["text", crits[1], L("crit2")]
    ];
    for (let j = 1; j <= critCount; j++) checks.push(["scale", toNum(inp["w" + j]), L("w" + j)]);
    for (let i = 1; i <= optCount; i++) {
      for (let j2 = 1; j2 <= critCount; j2++) checks.push(["scale", toNum(inp["s" + i + j2]), L("s" + i + j2)]);
    }
    for (let x = 0; x < checks.length; x++) {
      const ch = checks[x];
      if (ch[0] === "text") {
        if (!ch[1]) return fail("اكتب " + ch[2]);
      } else {
        if (ch[1] === null) return fail("اكتب " + ch[2]);
        if (!isInt(ch[1]) || ch[1] < 1 || ch[1] > 5) return fail(ch[2] + " لازم يكون رقم صحيح من 1 لـ 5");
      }
    }

    const ranking = [];
    for (let i3 = 1; i3 <= optCount; i3++) {
      let total = 0;
      for (let j3 = 1; j3 <= critCount; j3++) total += toNum(inp["w" + j3]) * toNum(inp["s" + i3 + j3]);
      ranking.push({ name: opts[i3 - 1], total: total, order: i3 });
    }
    ranking.sort(function (p, q) { return q.total - p.total || p.order - q.order; });

    let verdict;
    if (ranking[0].total > ranking[1].total) verdict = "الأعلى بالأرقام دي: " + ranking[0].name + ". " + DECISION_YOURS;
    else if (ranking.length === 3 && ranking[2].total === ranking[0].total) verdict = "التلات اختيارات متعادلين بالأرقام دي. " + DECISION_YOURS;
    else verdict = "الاختيارين متعادلين بالأرقام دي. " + DECISION_YOURS;

    const refs = [{ type: "O", key: "q3" }, { type: "O", key: "q4" }];
    const items = ranking.map(function (r) { return item(r.name + ": " + r.total, refs); });
    const sections = [{ heading: "المجموع لكل اختيار (الأهمية × الدرجة)", color: "#6A4799", items: items }];
    return Object.assign(frameworkMeta("decision_matrix"), {
      ok: true,
      title: "مصفوفة القرار",
      subtitle: "المعايير: " + crits.slice(0, critCount).join("، "),
      ranking: ranking.map(function (r) { return { name: r.name, total: r.total }; }),
      sections: sections,
      items: items,
      assumptions: "",
      note: "",
      verdict: verdict,
      confidence: confidenceGrade(refs, 0),
      sources: sourceLines(refs, { questions: { q3: QUESTION_TEXT.matrix_q3, q4: QUESTION_TEXT.matrix_q4 } })
    });
  }

  function parseParetoLines(text) {
    return String(text == null ? "" : text).split(/\r?\n/).map(function (line) {
      const i = line.indexOf(":");
      if (i === -1) return null;
      const name = line.slice(0, i).trim();
      const part = normalizeText(line.slice(i + 1)).replace(/(\d)[,\u066C\s]+(?=\d)/g, "$1");
      const m = part.match(/\d+(?:\.\d+)?/);
      if (!m) return null;
      const amount = Number(m[0]);
      if (!(amount > 0)) return null;
      return { name: name, amount: amount, line: line.trim() };
    }).filter(Boolean);
  }

  function fwPareto(inp) {
    const parsed = parseParetoLines(inp.productsText);
    if (!parsed.length) return fail("اكتب كل منتج ومبيعاته في سطر، زي: تيشيرت: 5000");
    const sorted = parsed.slice().sort(function (a, b) { return b.amount - a.amount || a.name.localeCompare(b.name, "ar"); });
    const total = sorted.reduce(function (t, x) { return t + x.amount; }, 0);
    let top = 0;
    let topSum = 0;
    while (top < sorted.length && topSum * 5 < total * 4) {
      topSum += sorted[top].amount;
      top++;
    }
    const n = sorted.length;
    const salesRef = { type: "S", key: "sales" };
    const line = function (x) { return item(x.name + ": " + fmt(x.amount) + " جنيه (" + Math.round(x.amount / total * 100) + "% من الإيراد)", [salesRef]); };
    const sections = [{ heading: "المنتجات اللي بتجيب 80% من الإيراد", color: "#0B6B53", items: sorted.slice(0, top).map(line) }];
    if (top < n) sections.push({ heading: "باقي المنتجات", color: "#B44C32", items: sorted.slice(top).map(line) });
    return Object.assign(frameworkMeta("pareto"), {
      ok: true,
      title: "تحليل 80/20 لمنتجاتك",
      subtitle: "إجمالي المبيعات اللي كتبتها: " + fmt(total) + " جنيه",
      sections: sections,
      items: flatten(sections),
      lines: parsed.map(function (x) { return x.line; }),
      assumptions: "",
      note: "",
      verdict: top + " من " + n + " منتجات (" + Math.round(top / n * 100) + "%) بيجيبوا " + Math.round(topSum / total * 100) + "% من إيرادك",
      confidence: confidenceGrade([salesRef], 0),
      sources: sourceLines([salesRef], { paretoCard: true })
    });
  }

  function fwPremortem(inp) {
    const plan = str(inp.plan);
    const r1 = str(inp.reason1);
    const r2 = str(inp.reason2);
    const err = firstError([
      ["text", plan, fieldLabel("premortem", "plan")],
      ["text", r1, fieldLabel("premortem", "reason1")]
    ]);
    if (err) return fail(err);
    const q2 = { type: "O", key: "q2" };
    const refs = [q2];
    const yours = [item(r1, [q2])];
    if (r2) {
      const q3 = { type: "O", key: "q3" };
      refs.push(q3);
      yours.push(item(r2, [q3]));
    }
    const sections = [
      { heading: "الأسباب اللي إنت شايفها", color: "#B44C32", items: yours },
      {
        heading: "أسباب مقترحة ووقايتها",
        color: "#0B6B53",
        items: [
          item("الفلوس تخلص قبل ما الخطة تجيب نتيجة — الوقاية: احسب هتصرف كام في أول 3 شهور قبل ما تبدأ", []),
          item("الطلب أقل من المتوقع — الوقاية: جرّب على نطاق صغير الأول قبل ما تلتزم", [])
        ]
      }
    ];
    return Object.assign(frameworkMeta("premortem"), {
      ok: true,
      title: "ما قبل الفشل: " + plan,
      subtitle: "إيه اللي ممكن يبوّظ الخطة وإزاي تحمي نفسك",
      sections: sections,
      items: flatten(sections),
      assumptions: ESTIMATE_NOTE,
      note: "",
      verdict: DECISION_YOURS,
      confidence: confidenceGrade(refs, 2),
      sources: sourceLines(refs, { questions: questionMap("premortem") })
    });
  }

  function fwBreakeven(inp) {
    const r = simBreakeven(inp);
    if (!r.ok) return r;
    return Object.assign({}, r, frameworkMeta("breakeven"), {
      sections: r.items.length ? [{ heading: "ملخص التعادل", color: "#0B6B53", items: r.items }] : [],
      note: ""
    });
  }

  function runFramework(frameworkId, input) {
    const inp = input || {};
    if (frameworkId === "swot") return fwSwot(inp);
    if (frameworkId === "price_range") return fwPriceRange(inp);
    if (frameworkId === "decision_matrix") return fwMatrix(inp);
    if (frameworkId === "pareto") return fwPareto(inp);
    if (frameworkId === "premortem") return fwPremortem(inp);
    if (frameworkId === "breakeven") return fwBreakeven(inp);
    return fail("الإطار ده مش موجود");
  }

  // ------------------------------------------------------- answers (3-و)

  const CHOSEN_HANDLER = {
    "abu-elhesba": "price",
    "mizan-elseer": "price_range",
    "elkashaf": "pareto",
    "elmostashar": "matrix",
    "sanea-elorood": "marketing",
    "modir-elmabeat": "wa_sales"
  };

  function simBullets(sim) {
    const out = [];
    if (sim.mode === "price_change") {
      const s = sim.scenarios;
      const p0 = sim.inputsSummary[0].value.replace(" جنيه", "");
      const p1 = sim.inputsSummary[1].value.split(" جنيه")[0];
      const row = function (name, price, x) {
        return name + " (" + price + " ج): " + fmt(x.units) + " قطعة · إيراد " + fmt(x.revenue) + " ج · ربح " + fmt(x.profit) + " ج.";
      };
      out.push(row("دلوقتي", p0, s.now), row("محافظ", p1, s.conservative), row("متفائل", p1, s.optimistic));
    } else if (sim.mode === "discount") {
      const t = sim.scenarios;
      out.push("من غير عرض: " + fmt(t.base.units) + " قطعة · ربح " + fmt(t.base.profit) + " ج.");
      out.push("محافظ: " + fmt(t.conservative.units) + " قطعة · ربح " + fmt(t.conservative.profit) + " ج (الفرق " + fmt(t.conservative.deltaProfit) + " ج).");
      out.push("متفائل: " + fmt(t.optimistic.units) + " قطعة · ربح " + fmt(t.optimistic.profit) + " ج (الفرق " + fmt(t.optimistic.deltaProfit) + " ج).");
    } else {
      (sim.items || []).forEach(function (it) { out.push(it.text); });
    }
    if (sim.note) out.push(sim.note);
    if (sim.assumptions) out.push("الافتراضات: " + sim.assumptions);
    return out;
  }

  function answerQuestion(question, savedShop, preferredAssistantId, paretoLines) {
    const shop = savedShop || {};
    const q = String(question == null ? "" : question).trim();
    const p = parseQuestion(q, shop);
    const chosen = preferredAssistantId && CHOSEN_HANDLER[preferredAssistantId] ? preferredAssistantId : "";
    const handler = !chosen || chosen === p.assistantId ? p.route : CHOSEN_HANDLER[chosen];
    const assistant = chosen ? getAssistant(chosen) : p.assistantId ? getAssistant(p.assistantId) : TAMARA_GUIDE;
    const routeNote = chosen
      ? "«" + assistant.name + "» بيرد على سؤالك."
      : p.assistantId ? "تمارة اختارت «" + assistant.name + "»." : "";
    const product = str(shop.product);

    const out = {
      assistant: assistant,
      question: q,
      routeNote: routeNote,
      summary: "",
      bullets: [],
      confidence: null,
      sources: [],
      ctaLabel: null,
      ctaView: null,
      ctaFramework: null,
      ctaPrefill: null,
      simulation: null,
      framework: null
    };

    function cta(label, view, prefill, fw) {
      out.ctaLabel = label;
      out.ctaView = view;
      out.ctaPrefill = prefill || null;
      out.ctaFramework = fw || null;
    }

    function fromSim(sim) {
      if (!sim.ok) {
        out.summary = sim.error;
        return;
      }
      out.simulation = sim;
      out.summary = sim.verdict;
      out.bullets = simBullets(sim);
      out.confidence = sim.confidence;
      out.sources = sim.sources;
    }

    function shopInput(mode) {
      return {
        mode: mode,
        product: shop.product,
        currentPrice: shop.currentPrice,
        unitCost: shop.unitCost,
        units56Days: shop.units56Days,
        fixedCostsMonthly: shop.fixedCostsMonthly,
        savedShop: shop
      };
    }

    const calcRoute = handler === "price" || handler === "offer" || handler === "breakeven";
    if (calcRoute && p.otherProduct) {
      out.summary = "الحساب السريع هنا على " + product + " بس. عشان " + p.otherProduct + " افتح المحاكاة واكتب أرقامه.";
      cta("افتح المحاكاة", "simulation", { mode: "price_change", product: p.otherProduct, currentPrice: null, newPrice: null, unitCost: null, units56Days: null });
      return out;
    }

    if (handler === "price") {
      if (p.newPrice === null) {
        out.summary = "قولي السعر الجديد كام، زي: لو رفعت السعر لـ 280، أو حطه في المحاكاة.";
        cta("افتح المحاكاة", "simulation", { mode: "price_change" });
        return out;
      }
      fromSim(runSimulation(Object.assign(shopInput("price_change"), { newPrice: p.newPrice })));
      cta("عدّل الأرقام في المحاكاة", "simulation", { mode: "price_change", newPrice: p.newPrice });
      return out;
    }

    if (handler === "offer") {
      const missing = p.offerType === "second" ? p.k === null : p.discountPct === null;
      if (missing) {
        out.summary = "قولي نسبة الخصم كام، أو حطها في المحاكاة.";
        cta("افتح المحاكاة", "simulation", { mode: "discount", offerType: p.offerType });
        return out;
      }
      const prefill = { mode: "discount", offerType: p.offerType, days: p.days };
      if (p.offerType === "second") prefill.k = p.k;
      else prefill.discountPct = p.discountPct;
      fromSim(runSimulation(Object.assign(shopInput("discount"), prefill)));
      if (p.daysAssumed) out.bullets.push("افترضت إن العرض 7 أيام، تقدر تغيّره في المحاكاة.");
      cta("افتح المحاكاة على العرض", "simulation", prefill);
      return out;
    }

    if (handler === "breakeven") {
      fromSim(runSimulation(shopInput("breakeven")));
      cta("افتح نقطة التعادل في المحاكاة", "simulation", { mode: "breakeven" });
      return out;
    }

    if (handler === "price_range") {
      out.summary = "عشان أحدد نطاق سعر " + p.pricingProduct + " محتاجة منك 4 أسعار من إحساسك بالزباين: سعر لو أقل منه الزبون يشك في الجودة، سعر يحسه صفقة، سعر يحسه غالي بس يشتري، وسعر غالي لدرجة إنه يمشي.";
      cta("افتح نطاق السعر", "frameworks", { product: p.pricingProduct }, "price_range");
      return out;
    }

    if (handler === "pareto") {
      const lines = Array.isArray(paretoLines) ? paretoLines : [];
      let fw = null;
      let prefix = "";
      if (!shop.isDemo && lines.length) {
        fw = runFramework("pareto", { productsText: lines.join("\n") });
      } else if (shop.isDemo) {
        fw = runFramework("pareto", { productsText: NOUR_PARETO_LINES.join("\n") });
        prefix = "على مثال نور: ";
      }
      if (fw && fw.ok) {
        out.framework = fw;
        out.summary = prefix + fw.verdict;
        out.bullets = fw.items.map(function (it) { return it.text; });
        out.confidence = fw.confidence;
        out.sources = fw.sources;
        cta("افتح إطار 80/20", "frameworks", null, "pareto");
        return out;
      }
      out.summary = "اكتب مبيعات منتجاتك في إطار 80/20 وأنا أحسبهالك.";
      cta("افتح إطار 80/20", "frameworks", null, "pareto");
      return out;
    }

    if (handler === "matrix") {
      out.summary = "عشان أقارن محتاجة الاختيارات والمعايير والدرجات.";
      cta("افتح مصفوفة القرار", "frameworks", null, "decision_matrix");
      return out;
    }

    if (handler === "wa_sales") {
      out.summary = "لما الزبون يقول «غالي»، ما تدافعش ولا تنزّل السعر على طول. وضّح قيمة المنتج واسأله عن اللي محتاجه.";
      out.bullets = [
        "رد جاهز: «حقك تسأل يا فندم. تحب أعرّفك إيه اللي في " + product + " يستاهل سعره، ولا أبعتلك المتاح؟»",
        "رسالة متابعة بعد يوم: «مساء الخير يا فندم، لو لسه محتاج " + product + " قولي وأنا أساعدك.»"
      ];
      return out;
    }

    if (handler === "marketing") {
      out.summary = "بدل خصم مباشر ياكل هامشك، فكّر في عرض «التانية بخصم» على " + product + ".";
      out.bullets = ["احسبه الأول في المحاكاة، تبويب العرض، نوع «التانية بخصم»، عشان تعرف محتاج تبيع كام عشان ما تخسرش."];
      cta("احسبه في المحاكاة", "simulation", { mode: "discount", offerType: "second" });
      return out;
    }

    out.summary = "أقدر أحسبلك تغيير سعر، أو عرض وخصم، أو نقطة التعادل، أو أفتحلك إطار تفكير. اكتبلي القرار بالأرقام، زي: لو رفعت السعر لـ 280.";
    return out;
  }

  // -------------------------------------------------------- WhatsApp (3-م)

  function nourExampleSim() {
    return runSimulation({
      mode: "price_change",
      product: DEFAULT_SHOP.product,
      currentPrice: DEFAULT_SHOP.currentPrice,
      newPrice: DEFAULT_SHOP.newPrice,
      unitCost: DEFAULT_SHOP.unitCost,
      units56Days: DEFAULT_SHOP.units56Days,
      savedShop: DEFAULT_SHOP
    });
  }

  function cell(v) {
    return v === null || v === undefined ? "—" : fmt(v);
  }

  function buildWhatsAppPack(simResult, shopName) {
    let s = simResult;
    let example = false;
    if (!s || !s.ok) {
      s = nourExampleSim();
      example = true;
    }
    const lines = [];
    if (example) lines.push("مثال نور:");
    if (s.mode === "discount") lines.push("حسبتها لك على " + formatDays(s.days) + ":");
    else if (s.mode === "breakeven") lines.push("حسبتها لك في الشهر:");
    else lines.push("حسبتها لك على 28 يوم:");
    lines.push(s.title, "");
    if (s.rows) {
      s.rows.forEach(function (r) {
        const parts = [];
        r.values.forEach(function (v, i) {
          if (v !== null && v !== undefined) parts.push(s.columns[i] + " " + cell(v));
        });
        lines.push("• " + r.label + ": " + parts.join(" | "));
      });
    } else {
      (s.items || []).forEach(function (it) { lines.push("• " + it.text); });
    }
    if (s.note) lines.push(s.note);
    if (s.assumptions) lines.push("", "الافتراضات: " + s.assumptions);
    lines.push("", s.verdict + (/[.!؟]$/.test(s.verdict) ? " " : ". ") + "والقرار ليك.");
    if (s.confidence) {
      if (s.confidence.weakLines.length) lines.push("", s.confidence.weakLines.join("\n"));
      lines.push("", s.confidence.label);
    }

    return {
      shopName: example ? DEFAULT_SHOP.name : (shopName || ""),
      isExample: example,
      userQuestion: s.title + "؟",
      ownerMessage: lines.join("\n"),
      sourcesReply: "المصادر:\n" + (s.sources || []).map(function (x) { return "• " + x; }).join("\n"),
      privacyNote: "الزبون اللي بيكلم رقم المحل عمره ما يشوف الأرقام دي ولا سطر الثقة. ده لصاحب المحل بس."
    };
  }

  // ------------------------------------------------------ shop form (3-س)

  function validateShop(input) {
    const inp = input || {};
    const shop = {
      name: str(inp.name),
      industry: str(inp.industry),
      isDemo: false,
      product: str(inp.product),
      currentPrice: toNum(inp.currentPrice),
      unitCost: toNum(inp.unitCost),
      units56Days: toNum(inp.units56Days),
      fixedCostsMonthly: toNum(inp.fixedCostsMonthly)
    };
    const err = firstError([
      ["text", shop.name, LABELS.shopName],
      ["text", shop.product, LABELS.product],
      ["pos", shop.currentPrice, LABELS.currentPrice],
      ["nonneg", shop.unitCost, LABELS.unitCost],
      ["nonnegInt", shop.units56Days, LABELS.units56Days],
      ["pos", shop.fixedCostsMonthly, LABELS.fixedCostsMonthly]
    ]);
    if (err) return fail(err);
    return { ok: true, shop: shop };
  }

  return {
    ASSISTANTS: ASSISTANTS,
    FRAMEWORKS: FRAMEWORKS,
    FRAMEWORK_FIELDS: FRAMEWORK_FIELDS,
    LABELS: LABELS,
    DEFAULT_SHOP: DEFAULT_SHOP,
    NOUR_PARETO_LINES: NOUR_PARETO_LINES,
    PLAN_PRICE_EGP: PLAN_PRICE_EGP,
    PLAN_PERIOD_DAYS: PLAN_PERIOD_DAYS,
    fmt: fmt,
    pct: pct,
    getAssistant: getAssistant,
    normalizeText: normalizeText,
    sameProduct: sameProduct,
    parseQuestion: parseQuestion,
    classifyQuestion: classifyQuestion,
    confidenceGrade: confidenceGrade,
    tagItem: tagItem,
    formatDays: formatDays,
    parseParetoLines: parseParetoLines,
    runSimulation: runSimulation,
    runFramework: runFramework,
    answerQuestion: answerQuestion,
    buildWhatsAppPack: buildWhatsAppPack,
    validateShop: validateShop
  };
});
