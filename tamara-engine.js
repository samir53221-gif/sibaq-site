/* Tamara Decision Engine — Shared between Node.js server & browser
 * Powers SIBAQ (سباق) assistants with exact financial/strategic math
 * and Egyptian Arabic merchant-first reasoning.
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
      priceEgp: 199,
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
      priceEgp: 149,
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
      priceEgp: 199,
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
      priceEgp: 249,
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
      priceEgp: 179,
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
      priceEgp: 179,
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

  const BUNDLE_PRICE_EGP = 499;

  const FRAMEWORKS = [
    { id: "swot", name: "نقط القوة والضعف", questions: "لحد 5 أسئلة", assistantId: "elkashaf", assistantName: "محلل الأداء", desc: "صورة كاملة لمحلك بمصادر واضحة لكل نقطة وتنبيه على التقديرات" },
    { id: "breakeven", name: "نقطة التعادل", questions: "لحد 3 أسئلة", assistantId: "abu-elhesba", assistantName: "محلل الأرباح", desc: "تعرف تبيع كام قطعة في اليوم والشهر عشان تغطي كل مصاريفك" },
    { id: "price_range", name: "نطاق السعر المقبول", questions: "لحد 4 أسئلة", assistantId: "mizan-elseer", assistantName: "خبير التسعير", desc: "تحدد السعر اللي يكسبك وما يطفّشش الزبون" },
    { id: "decision_matrix", name: "مصفوفة القرار", questions: "لحد 4 أسئلة", assistantId: "elmostashar", assistantName: "مستشار القرارات", desc: "تقارن بين اختياراتك الكبيرة بدرجات وأوزان واضحة" },
    { id: "pareto", name: "تحليل 80/20", questions: "سؤال واحد", assistantId: "elkashaf", assistantName: "محلل الأداء", desc: "تكشف المنتجات القليلة اللي شايلة أغلب مكسب محلك" },
    { id: "premortem", name: "ما قبل الفشل", questions: "لحد 3 أسئلة", assistantId: "elmostashar", assistantName: "مستشار القرارات", desc: "تشوف إيه اللي ممكن يبوّظ خطتك قبل ما تصرف جنيه وتأمن نفسك" }
  ];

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

  function fmt(n) {
    if (!Number.isFinite(n)) return "0";
    return Math.round(n).toLocaleString("en-US");
  }

  function pct(n) {
    if (!Number.isFinite(n)) return "0%";
    return (n >= 0 ? "+" : "") + n.toFixed(1).replace(/\.0$/, "") + "%";
  }

  function getAssistant(id) {
    return ASSISTANTS.find(function (a) { return a.id === id; }) || ASSISTANTS[0];
  }

  function classifyQuestion(text) {
    const q = String(text || "").toLowerCase();
    if (/واتساب|زبون|رد|غالي|متابعة|استفسار|بيع|فاتورة/.test(q)) return "modir-elmabeat";
    if (/إعلان|فيسبوك|إنستجرام|بوست|حملة|تسويق|راكد|تصفية|عرض موسم/.test(q)) return "sanea-elorood";
    if (/فرع|أوسع|أفتح|مقارنة|اختيار|خطة|فشل|مخاطرة|استثمار|شريك/.test(q)) return "elmostashar";
    if (/شايل|قوة|ضعف|80|20|منتجات|تحليل|مخزون|تسريب/.test(q)) return "elkashaf";
    if (/أسعر|تسعير|سعر جديد|جاكيت|نطاق|الزبون يقبل/.test(q)) return "mizan-elseer";
    return "abu-elhesba";
  }

  function runSimulation(input) {
    const mode = (input && input.mode) || "price_change";
    const shopName = (input && input.shopName) || DEFAULT_SHOP.name;
    const product = (input && input.product) || DEFAULT_SHOP.product;
    const currentPrice = Math.max(1, Number(input && input.currentPrice) || 250);
    const unitCost = Math.max(0, Number(input && input.unitCost) || 150);
    const units56 = Math.max(1, Number(input && input.units56Days) || 560);
    const baseUnits28 = Math.round(units56 / 2);

    if (mode === "price_change") {
      const newPrice = Math.max(1, Number(input && input.newPrice) || 275);
      const priceChangePct = ((newPrice - currentPrice) / currentPrice) * 100;
      const baseUnitMargin = currentPrice - unitCost;
      const newUnitMargin = newPrice - unitCost;

      let consMult, optMult, assumptionText;
      if (priceChangePct >= 0) {
        const steps = priceChangePct / 10;
        consMult = Math.max(0.2, 1 - 0.15 * steps);
        optMult = Math.max(0.35, 1 - 0.05 * steps);
        assumptionText = "كل زيادة 10% في السعر بتقلل المبيعات من 5% (متفائل) لـ 15% (محافظ)، والمنتج ما بيأثرش بالسلب على مبيعات باقي منتجاتك.";
      } else {
        const steps = Math.abs(priceChangePct) / 10;
        consMult = 1 + 0.05 * steps;
        optMult = 1 + 0.15 * steps;
        assumptionText = "كل تخفيض 10% في السعر بيزوّد المبيعات من 5% (محافظ) لـ 15% (متفائل) مع ثبات تكلفة القطعة.";
      }

      const now = { units: baseUnits28, revenue: baseUnits28 * currentPrice, profit: baseUnits28 * baseUnitMargin };
      const consUnits = Math.round(baseUnits28 * consMult);
      const cons = { units: consUnits, revenue: consUnits * newPrice, profit: consUnits * newUnitMargin };
      const optUnits = Math.round(baseUnits28 * optMult);
      const opt = { units: optUnits, revenue: optUnits * newPrice, profit: optUnits * newUnitMargin };

      let maxDropPct = 0;
      if (newUnitMargin > 0 && baseUnitMargin > 0) {
        maxDropPct = (1 - baseUnitMargin / newUnitMargin) * 100;
      }

      let verdict;
      if (newUnitMargin <= 0) {
        verdict = "تحذير: السعر الجديد أقل من أو يساوي التكلفة — هتخسر في كل قطعة. ما تنفّذش السعر ده.";
      } else if (priceChangePct >= 0) {
        if (cons.profit >= now.profit) {
          verdict = "رفع السعر مكسب ليك حتى في السيناريو المحافظ، طالما مبيعات " + product + " ما نزلتش أكتر من " + Math.max(1, Math.round(maxDropPct)) + "%.";
        } else if (opt.profit > now.profit) {
          verdict = "رفع السعر ممكن يكسبك لو المبيعات ما نزلتش أكتر من " + Math.max(1, Math.round(maxDropPct)) + "% — جرّبه الأول على دفعة صغيرة.";
        } else {
          verdict = "رفع السعر بالشكل ده مخاطرة على الربح — الأفضل زيادة تدريجية أصغر (5%–8%).";
        }
      } else {
        verdict = cons.profit >= now.profit
          ? "تخفيض السعر مجزي لو فعلاً زوّد حجم البيع زي المتوقع."
          : "تخفيض السعر هياكل جزء من الربح إلا لو زوّدت مبيعاتك بأكتر من " + Math.round(((baseUnitMargin / newUnitMargin) - 1) * 100) + "%.";
      }

      return {
        mode: "price_change",
        assistantId: "abu-elhesba",
        assistantName: "محلل الأرباح",
        title: "لو غيّرت سعر " + product + " من " + fmt(currentPrice) + " لـ " + fmt(newPrice) + " جنيه (" + pct(priceChangePct) + ")",
        subtitle: "النتيجة المتوقعة في 28 يوم لـ " + shopName,
        inputsSummary: [
          { label: "السعر دلوقتي", value: fmt(currentPrice) + " جنيه" },
          { label: "السعر الجديد", value: fmt(newPrice) + " جنيه (" + pct(priceChangePct) + ")" },
          { label: "تكلفة القطعة", value: fmt(unitCost) + " جنيه" },
          { label: "مبيعات آخر 56 يوم", value: fmt(units56) + " قطعة" }
        ],
        columns: ["دلوقتي", "محافظ", "متفائل"],
        rows: [
          { label: "قطع", values: [fmt(now.units), fmt(cons.units), fmt(opt.units)] },
          { label: "الإيراد", values: [fmt(now.revenue), fmt(cons.revenue), fmt(opt.revenue)] },
          { label: "الربح", values: [fmt(now.profit), fmt(cons.profit), fmt(opt.profit)], highlight: true }
        ],
        footnote: "المبالغ بالجنيه المصري. «دلوقتي» = " + fmt(units56) + " قطعة في 56 يوم، يعني " + fmt(baseUnits28) + " قطعة في 28 يوم.",
        assumptions: assumptionText,
        verdict: verdict,
        confidence: { level: "عالية", sourcesCount: 3, assumptionsCount: 2, label: "الثقة: عالية — مبنية على 3 مصادر وافتراضين" },
        sources: [
          { text: "بيانات " + shopName + ": مبيعات آخر 56 يوم (" + fmt(units56) + " قطعة)", tag: "data" },
          { text: "بيانات " + shopName + ": السعر الحالي (" + fmt(currentPrice) + " ج) والمقترح (" + fmt(newPrice) + " ج)", tag: "data" },
          { text: "بيانات " + shopName + ": تكلفة القطعة المسجلة (" + fmt(unitCost) + " ج)", tag: "data" }
        ],
        raw: { product: product, currentPrice: currentPrice, newPrice: newPrice, unitCost: unitCost, now: now, cons: cons, opt: opt, maxDropPct: maxDropPct }
      };
    }

    if (mode === "discount") {
      const discountPct = Math.min(80, Math.max(1, Number(input && input.discountPct) || 20));
      const discPrice = Math.round(currentPrice * (1 - discountPct / 100));
      const baseUnitMargin = currentPrice - unitCost;
      const discUnitMargin = discPrice - unitCost;

      const now = { units: baseUnits28, revenue: baseUnits28 * currentPrice, profit: baseUnits28 * baseUnitMargin };
      const consUnits = Math.round(baseUnits28 * (1 + (discountPct / 100) * 1.1));
      const optUnits = Math.round(baseUnits28 * (1 + (discountPct / 100) * 2.2));
      const cons = { units: consUnits, revenue: consUnits * discPrice, profit: consUnits * discUnitMargin };
      const opt = { units: optUnits, revenue: optUnits * discPrice, profit: optUnits * discUnitMargin };

      let neededUpliftPct = null;
      if (discUnitMargin > 0) {
        neededUpliftPct = Math.round(((baseUnitMargin / discUnitMargin) - 1) * 100);
      }

      const verdict = discUnitMargin <= 0
        ? "الخصم " + discountPct + "% بيخلي السعر (" + fmt(discPrice) + " ج) أقل من التكلفة! وقف العرض ده فوراً أو قلّل الخصم لـ " + Math.max(5, Math.floor((baseUnitMargin / currentPrice) * 50)) + "%."
        : cons.profit >= now.profit
          ? "خصم " + discountPct + "% شغال وبيكسبك طالما المبيعات زادت على الأقل " + neededUpliftPct + "%."
          : "عشان خصم " + discountPct + "% ما ينزّلش ربحك، لازم مبيعاتك تزيد " + neededUpliftPct + "% على الأقل (يعني " + fmt(Math.ceil(baseUnits28 * (1 + neededUpliftPct / 100))) + " قطعة). البديل الأذكى: عرض «قطعتين بخصم على التانية».";

      return {
        mode: "discount",
        assistantId: "abu-elhesba",
        assistantName: "محلل الأرباح",
        title: "لو عملت خصم " + discountPct + "% على " + product + " (من " + fmt(currentPrice) + " لـ " + fmt(discPrice) + " جنيه)",
        subtitle: "تأثير العرض على الربح خلال 28 يوم لـ " + shopName,
        inputsSummary: [
          { label: "السعر قبل الخصم", value: fmt(currentPrice) + " جنيه" },
          { label: "السعر بعد الخصم", value: fmt(discPrice) + " جنيه (-" + discountPct + "%)" },
          { label: "هامش القطعة بعد الخصم", value: fmt(discUnitMargin) + " جنيه" },
          { label: "الزيادة المطلوبة للتعادل", value: neededUpliftPct !== null ? ("+" + neededUpliftPct + "% مبيعات") : "خسارة مباشرة" }
        ],
        columns: ["دلوقتي", "محافظ", "متفائل"],
        rows: [
          { label: "قطع", values: [fmt(now.units), fmt(cons.units), fmt(opt.units)] },
          { label: "الإيراد", values: [fmt(now.revenue), fmt(cons.revenue), fmt(opt.revenue)] },
          { label: "الربح", values: [fmt(now.profit), fmt(cons.profit), fmt(opt.profit)], highlight: true }
        ],
        footnote: "المبالغ بالجنيه المصري على فترة 28 يوم. لو العرض لمدة أسبوع اقسم الأرقام على 4.",
        assumptions: "الخصم يزوّد الطلب ما بين 1.1× و2.2× من نسبة الخصم، مع ثبات المصاريف الثابتة وتكلفة القطعة.",
        verdict: verdict,
        confidence: { level: "عالية", sourcesCount: 3, assumptionsCount: 2, label: "الثقة: عالية — مبنية على 3 مصادر وافتراضين" },
        sources: [
          { text: "بيانات " + shopName + ": السعر والتكلفة الحالية للقطعة", tag: "data" },
          { text: "كلامك: نسبة الخصم المقترحة (" + discountPct + "%)", tag: "user" },
          { text: "تقدير: حساسية الطلب للخصم في سوق التجزئة المصري", tag: "estimate" }
        ],
        raw: { product: product, currentPrice: currentPrice, newPrice: discPrice, unitCost: unitCost, now: now, cons: cons, opt: opt, discountPct: discountPct, neededUpliftPct: neededUpliftPct }
      };
    }

    const fixedCosts = Math.max(1000, Number(input && input.fixedCostsMonthly) || DEFAULT_SHOP.fixedCostsMonthly);
    const margin = currentPrice - unitCost;
    const beUnitsMonth = margin > 0 ? Math.ceil(fixedCosts / margin) : 0;
    const beUnitsDay = margin > 0 ? Math.ceil(beUnitsMonth / 28) : 0;
    const beRevenue = beUnitsMonth * currentPrice;
    const safetyUnits = baseUnits28 - beUnitsMonth;
    const currentNetProfit = (baseUnits28 * margin) - fixedCosts;

    const verdict = margin <= 0
      ? "هامش القطعة صفر أو سالب — مستحيل توصل لنقطة التعادل قبل ما ترفع السعر أو تقلل التكلفة."
      : safetyUnits >= 0
        ? "نقطة التعادل عندك " + fmt(beUnitsMonth) + " قطعة في الشهر (" + fmt(beUnitsDay) + " قطعة في اليوم). مبيعاتك الحالية معدية التعادل بـ " + fmt(safetyUnits) + " قطعة وصافي ربحك التقديري " + fmt(currentNetProfit) + " جنيه."
        : "محتاج تزوّد مبيعاتك بـ " + fmt(Math.abs(safetyUnits)) + " قطعة في الشهر عشان تغطي مصاريفك الثابتة (" + fmt(fixedCosts) + " جنيه).";

    return {
      mode: "breakeven",
      assistantId: "abu-elhesba",
      assistantName: "محلل الأرباح",
      title: "نقطة التعادل لـ " + shopName + " (" + product + ")",
      subtitle: "أقل مبيعات تغطي الإيجار والمرتبات والمصاريف الثابتة",
      inputsSummary: [
        { label: "المصاريف الثابتة/شهر", value: fmt(fixedCosts) + " جنيه" },
        { label: "هامش ربح القطعة", value: fmt(margin) + " جنيه" },
        { label: "التعادل الشهري", value: fmt(beUnitsMonth) + " قطعة" },
        { label: "التعادل اليومي", value: fmt(beUnitsDay) + " قطعة/يوم" }
      ],
      columns: ["نقطة التعادل", "مبيعاتك دلوقتي", "الهدف الآمن (+25%)"],
      rows: [
        { label: "قطع / شهر", values: [fmt(beUnitsMonth), fmt(baseUnits28), fmt(Math.ceil(beUnitsMonth * 1.25))] },
        { label: "الإيراد", values: [fmt(beRevenue), fmt(baseUnits28 * currentPrice), fmt(Math.ceil(beUnitsMonth * 1.25) * currentPrice)] },
        { label: "صافي الربح", values: ["0", fmt(currentNetProfit), fmt(Math.round(fixedCosts * 0.25))], highlight: true }
      ],
      footnote: "حساب التعادل مبني على 28 يوم تشغيل فعلي في الشهر، وبافتراض إن ده متوسط هامش القطعة في المحل.",
      assumptions: "المصاريف الثابتة ثابتة طول الشهر، ومافيش هالك أو مرتجعات أعلى من المعتاد.",
      verdict: verdict,
      confidence: { level: "عالية", sourcesCount: 3, assumptionsCount: 1, label: "الثقة: عالية — مبنية على 3 مصادر وافتراض واحد" },
      sources: [
        { text: "كلامك: المصاريف الثابتة الشهرية (" + fmt(fixedCosts) + " جنيه)", tag: "user" },
        { text: "بيانات " + shopName + ": سعر البيع (" + fmt(currentPrice) + " ج) وتكلفة القطعة (" + fmt(unitCost) + " ج)", tag: "data" },
        { text: "بيانات " + shopName + ": متوسط مبيعات 28 يوم (" + fmt(baseUnits28) + " قطعة)", tag: "data" }
      ],
      raw: { product: product, fixedCosts: fixedCosts, margin: margin, beUnitsMonth: beUnitsMonth, beUnitsDay: beUnitsDay, beRevenue: beRevenue, currentNetProfit: currentNetProfit }
    };
  }

  function runFramework(frameworkId, input) {
    const inp = input || {};
    const shopName = inp.shopName || DEFAULT_SHOP.name;

    if (frameworkId === "swot") {
      const topProduct = inp.topProduct || (DEFAULT_SHOP.product + " (140,000 جنيه في 56 يوم)");
      const strengthUser = inp.strength || "الزباين بيحبوا إن المقاسات كلها موجودة والخامة ثابتة";
      const weaknessUser = inp.weakness || "الزحمة قدام البروفة يوم الجمعة وبطء الكاشير";
      const oppUser = inp.opportunity || "طلبات جملة من مدارس وشركات المنطقة";
      const threatUser = inp.threat || "محل جديد فتح في نفس الشارع بأسعار أقل";

      return {
        frameworkId: "swot",
        assistantId: "elkashaf",
        assistantName: "محلل الأداء",
        title: "نقط القوة والضعف: " + shopName,
        subtitle: "كارت تفكير مرتب — كل بند عليه مصدره بوضوح",
        sections: [
          {
            heading: "نقط القوة",
            color: "#0B6B53",
            items: [
              { text: strengthUser, source: "user", sourceLabel: "من كلامك" },
              { text: "أكتر منتج شايل المبيعات: " + topProduct, source: "data", sourceLabel: "من بيانات محلك" }
            ]
          },
          {
            heading: "نقط الضعف",
            color: "#B44C32",
            items: [
              { text: weaknessUser, source: "user", sourceLabel: "من كلامك" },
              { text: "الاعتماد على الكاش بس من غير إنستاباي أو محفظة بيضيّع جزء من البيع السريع", source: "estimate", sourceLabel: "تقدير — محتاج تأكيد" }
            ]
          },
          {
            heading: "الفرص",
            color: "#1B6B85",
            items: [
              { text: oppUser, source: "user", sourceLabel: "من كلامك" },
              { text: "باقات موسمية وبيع عبر واتساب للعملاء اللي اشتروا قبل كده بتكلفة تسويق شبه صفر", source: "estimate", sourceLabel: "تقدير — محتاج تأكيد" }
            ]
          },
          {
            heading: "التهديدات",
            color: "#A36B0D",
            items: [
              { text: threatUser, source: "user", sourceLabel: "من كلامك" },
              { text: "تغيّر أسعار الموردين والخامات ممكن يضغط هامش ربحك لو ما راجعتش الأسعار شهرياً", source: "estimate", sourceLabel: "تقدير — محتاج تأكيد" }
            ]
          }
        ],
        assumptions: "البنود اللي عليها «تقدير — محتاج تأكيد» اقتراح من تمارة حسب نشاط محلك وتقدر تعدّلها أو تلغيها في ثانية.",
        verdict: "أكبر مكسب سريع لـ " + shopName + " دلوقتي هو استغلال «" + topProduct.split("(")[0].trim() + "» مع فتح قناة طلبات واتساب وإنستاباي وتجهيز عرض مضاد للمنافس من غير حرب أسعار.",
        confidence: { level: "متوسطة", sourcesCount: 5, assumptionsCount: 3, label: "الثقة: متوسطة — مبنية على 5 مصادر و3 افتراضات" },
        sources: [
          { text: "كلامك: نقط القوة والضعف والفرص والتهديدات اللي كتبتها", tag: "user" },
          { text: "بيانات " + shopName + ": أعلى منتج مبيعاً", tag: "data" },
          { text: "تقدير تمارة: أنماط التجزئة في السوق المصري (3 بنود محتاجة تأكيدك)", tag: "estimate" }
        ]
      };
    }

    if (frameworkId === "price_range") {
      const product = inp.product || "الجاكيت الجديد";
      const cost = Math.max(1, Number(inp.unitCost) || 420);
      const tooCheap = Math.max(cost, Number(inp.tooCheap) || Math.round(cost * 1.15));
      const bargain = Math.max(tooCheap + 10, Number(inp.bargain) || Math.round(cost * 1.45));
      const gettingExpensive = Math.max(bargain + 10, Number(inp.gettingExpensive) || Math.round(cost * 1.85));
      const tooExpensive = Math.max(gettingExpensive + 10, Number(inp.tooExpensive) || Math.round(cost * 2.2));
      const sweetLow = Math.round((bargain + gettingExpensive) * 0.48);
      const sweetHigh = Math.round((bargain + gettingExpensive) * 0.54);
      const recommended = Math.round(((sweetLow + sweetHigh) / 2) / 10) * 10 - 5;
      const marginPct = Math.round(((recommended - cost) / recommended) * 100);

      return {
        frameworkId: "price_range",
        assistantId: "mizan-elseer",
        assistantName: "خبير التسعير",
        title: "نطاق السعر المقبول: " + product,
        subtitle: "تحليل حساسية السعر (Van Westendorp) لـ " + shopName,
        metrics: [
          { label: "السعر المقترح الأنسب", value: fmt(recommended) + " جنيه", accent: true },
          { label: "النطاق الآمن", value: fmt(sweetLow) + " – " + fmt(sweetHigh) + " ج" },
          { label: "هامش الربح المتوقع", value: marginPct + "% (" + fmt(recommended - cost) + " ج/قطعة)" },
          { label: "الحد الأدنى الآمن", value: fmt(Math.round(cost * 1.35)) + " جنيه" }
        ],
        sections: [
          {
            heading: "خريطة تسعير الزبون",
            color: "#C47D12",
            items: [
              { text: "أقل من " + fmt(tooCheap) + " جنيه: الزبون هيشك في الخامة والجودة", source: "user", sourceLabel: "من كلامك" },
              { text: "حوالين " + fmt(bargain) + " جنيه: صفقة ممتازة بس هامش ربحك أقل من الإمكانية", source: "user", sourceLabel: "من كلامك" },
              { text: "بين " + fmt(sweetLow) + " و " + fmt(sweetHigh) + " جنيه: المنطقة الذهبية (قيمة عالية + ربح قوي)", source: "data", sourceLabel: "حساب تمارة" },
              { text: "أعلى من " + fmt(tooExpensive) + " جنيه: الزبون هيمشي للمنافس", source: "user", sourceLabel: "من كلامك" }
            ]
          }
        ],
        assumptions: "الأرقام مبنية على تقديرك لرد فعل زبون منطقتك، ويفضّل اختبار السعر المقترح على أول 20 زبون.",
        verdict: "ابدأ تسعير " + product + " عند " + fmt(recommended) + " جنيه — هيديك هامش " + marginPct + "% (" + fmt(recommended - cost) + " جنيه في القطعة) ويسيبلك مساحة لخصم 10% في المواسم من غير خسارة.",
        confidence: { level: "عالية", sourcesCount: 4, assumptionsCount: 1, label: "الثقة: عالية — مبنية على 4 مصادر وافتراض واحد" },
        sources: [
          { text: "كلامك: تكلفة القطعة (" + fmt(cost) + " ج) وأربع نقاط حساسية السعر", tag: "user" },
          { text: "معادلة خبير التسعير: التسعير النفسي + حماية الهامش", tag: "data" }
        ]
      };
    }

    if (frameworkId === "decision_matrix") {
      const optA = inp.optA || "توسيع المحل الحالي";
      const optB = inp.optB || "فتح فرع تاني";
      const optC = inp.optC || "إطلاق قناة بيع أونلاين + واتساب";
      const scoreA = (Number(inp.aProfit) || 7) * 0.35 + (10 - (Number(inp.aRisk) || 3)) * 0.25 + (Number(inp.aSpeed) || 8) * 0.2 + (10 - (Number(inp.aCost) || 4)) * 0.2;
      const scoreB = (Number(inp.bProfit) || 9) * 0.35 + (10 - (Number(inp.bRisk) || 8)) * 0.25 + (Number(inp.bSpeed) || 4) * 0.2 + (10 - (Number(inp.bCost) || 9)) * 0.2;
      const scoreC = (Number(inp.cProfit) || 8) * 0.35 + (10 - (Number(inp.cRisk) || 2)) * 0.25 + (Number(inp.cSpeed) || 9) * 0.2 + (10 - (Number(inp.cCost) || 2)) * 0.2;

      const ranked = [
        { name: optA, score: Number(scoreA.toFixed(1)) },
        { name: optB, score: Number(scoreB.toFixed(1)) },
        { name: optC, score: Number(scoreC.toFixed(1)) }
      ].sort(function (x, y) { return y.score - x.score; });

      return {
        frameworkId: "decision_matrix",
        assistantId: "elmostashar",
        assistantName: "مستشار القرارات",
        title: "مصفوفة القرار لـ " + shopName,
        subtitle: "مقارنة موزونة: الربح 35% · أمان المخاطرة 25% · سرعة العائد 20% · خفة التكلفة 20%",
        metrics: ranked.map(function (r, i) {
          return { label: i === 0 ? "الاختيار الأول (الأقوى)" : ("المركز " + (i + 1)), value: r.name + " — " + r.score + "/10", accent: i === 0 };
        }),
        sections: [
          {
            heading: "ليه ده الترتيب الصح؟",
            color: "#6A4799",
            items: ranked.map(function (r, i) {
              return {
                text: (i + 1) + ". " + r.name + ": جاب " + r.score + " من 10 حسب التوازن بين الربح والمخاطرة والتكلفة وسرعة العائد",
                source: "data",
                sourceLabel: "حساب موزون"
              };
            })
          }
        ],
        assumptions: "الأوزان مصممة لصاحب مشروع بيدير السيولة بحرص (35% ربح، 25% أمان). لو معاك تمويل فائض ممكن تعلّي وزن التوسع.",
        verdict: "ابدأ بـ «" + ranked[0].name + "» (" + ranked[0].score + "/10) لأنه أعلى عائد مقابل أقل مخاطرة، وخلّي «" + ranked[1].name + "» المرحلة التانية بعد 3 شهور.",
        confidence: { level: "عالية", sourcesCount: 3, assumptionsCount: 1, label: "الثقة: عالية — مبنية على تقييماتك و4 أوزان واضحة" },
        sources: [
          { text: "كلامك: التلات اختيارات وتقييم الربح والمخاطرة والتكلفة لكل اختيار", tag: "user" },
          { text: "نموذج مستشار القرارات: أوزان أمان السيولة للمشروعات الصغيرة والمتوسطة", tag: "estimate" }
        ]
      };
    }

    if (frameworkId === "pareto") {
      const rawLines = String(inp.productsText || "تيشيرت قطن: 140000\nبنطلون جينز: 62000\nقميص كتان: 28000\nشورت صيفي: 12000\nإكسسوارات: 8000")
        .split("\n")
        .map(function (l) { return l.trim(); })
        .filter(Boolean);

      const parsed = rawLines.map(function (line) {
        const parts = line.split(/[:،,-]/);
        const name = (parts[0] || "منتج").trim();
        const rev = Number(String(parts[1] || "0").replace(/[^\d.]/g, "")) || 0;
        return { name: name, rev: rev };
      }).filter(function (x) { return x.rev > 0; }).sort(function (a, b) { return b.rev - a.rev; });

      const total = parsed.reduce(function (s, x) { return s + x.rev; }, 0) || 1;
      let cum = 0;
      const vital = [];
      const tail = [];
      for (let i = 0; i < parsed.length; i++) {
        const item = parsed[i];
        const share = Math.round((item.rev / total) * 100);
        cum += share;
        const row = { name: item.name, rev: item.rev, share: share, cum: Math.min(100, cum) };
        if (vital.length === 0 || (cum - share) < 75) vital.push(row);
        else tail.push(row);
      }
      const vitalShare = vital.reduce(function (s, x) { return s + x.share; }, 0);

      return {
        frameworkId: "pareto",
        assistantId: "elkashaf",
        assistantName: "محلل الأداء",
        title: "تحليل 80/20 لمنتجات " + shopName,
        subtitle: "إجمالي المبيعات المحلّلة: " + fmt(total) + " جنيه",
        metrics: [
          { label: "المنتجات الشايلة المحل", value: vital.length + " من " + parsed.length + " منتجات", accent: true },
          { label: "نسبتهم من الإيراد", value: vitalShare + "% من الفلوس" }
        ],
        sections: [
          {
            heading: "المنتجات الشايلة المحل (ركّز مخزونك وميزانيتك هنا)",
            color: "#0B6B53",
            items: vital.map(function (x) { return { text: x.name + ": " + fmt(x.rev) + " جنيه (" + x.share + "% من إجمالي المبيعات)", source: "data", sourceLabel: "من بيانات محلك" }; })
          },
          {
            heading: "المنتجات التقيلة / البطيئة (صفّي أو قلّل الشراء منها)",
            color: "#B44C32",
            items: tail.length
              ? tail.map(function (x) { return { text: x.name + ": " + fmt(x.rev) + " جنيه (" + x.share + "% فقط)", source: "data", sourceLabel: "من بيانات محلك" }; })
              : [{ text: "كل منتجاتك متوزعة بشكل متوازن نسبياً.", source: "data", sourceLabel: "من بيانات محلك" }]
          }
        ],
        assumptions: "التحليل مبني على الإيرادات؛ لو في منتج هامش ربحه أقل بكتير من الباقي يفضّل نعيد الحساب على صافي الربح.",
        verdict: vital.map(function (v) { return v.name; }).join(" و") + " شايلين " + vitalShare + "% من دخل " + shopName + " — ما تسمحش أبداً إن مقاساتهم تخلص، وقلّل رأس المال المجمد في باقي الأصناف.",
        confidence: { level: "عالية", sourcesCount: parsed.length, assumptionsCount: 1, label: "الثقة: عالية — مبنية على " + parsed.length + " منتجات وافتراض واحد" },
        sources: [{ text: "بيانات " + shopName + ": أرقام مبيعات " + parsed.length + " أصناف", tag: "data" }]
      };
    }

    if (frameworkId === "premortem") {
      const plan = inp.plan || "فتح فرع تاني في شارع جانبي خلال 3 شهور";
      const budget = Math.max(1000, Number(inp.budget) || 150000);
      const worstFear = inp.worstFear || "الإيجار ياكل السيولة في أول 4 شهور قبل ما الرجل تتعود على المكان";

      return {
        frameworkId: "premortem",
        assistantId: "elmostashar",
        assistantName: "مستشار القرارات",
        title: "تحليل ما قبل الفشل: " + plan,
        subtitle: "ميزانية مقترحة: " + fmt(budget) + " جنيه — إزاي تحمي فلوسك قبل ما تبدأ",
        sections: [
          {
            heading: "أكبر 3 أسباب ممكن تبوّظ الخطة",
            color: "#B44C32",
            items: [
              { text: "خطر السيولة: " + worstFear, source: "user", sourceLabel: "من كلامك" },
              { text: "إنفاق أكتر من 70% من الـ " + fmt(budget) + " جنيه في التجهيز والديكور وترك المحل من غير احتياطي تشغيل لـ 3 شهور", source: "estimate", sourceLabel: "تقدير — محتاج تأكيد" },
              { text: "اعتماد المبيعات على وجودك الشخصي في الفرع الأول وتشتّت الإدارة بين المكانين", source: "estimate", sourceLabel: "تقدير — محتاج تأكيد" }
            ]
          },
          {
            heading: "خطة الحماية قبل ما تصرف جنيه",
            color: "#0B6B53",
            items: [
              { text: "احجز " + fmt(Math.round(budget * 0.35)) + " جنيه (35%) كاحتياطي تشغيل وإيجار ما يتلمسش في الديكور", source: "data", sourceLabel: "قاعدة أمان" },
              { text: "حط شرط خروج واضح: لو المبيعات بعد 60 يوم أقل من 65% من نقطة التعادل نغيّر الخطة فوراً", source: "data", sourceLabel: "قاعدة أمان" },
              { text: "اعمل تجربة طلبات في المنطقة الجديدة أونلاين/واتساب لمدة أسبوعين قبل توقيع العقد", source: "estimate", sourceLabel: "تقدير — محتاج تأكيد" }
            ]
          }
        ],
        assumptions: "قاعدة الـ 35% احتياطي تشغيل مناسبة لأغلب محلات التجزئة والخدمات في مصر.",
        verdict: "ما توقّعش التزام طويل قبل ما تحجز " + fmt(Math.round(budget * 0.35)) + " جنيه احتياطي أمان وتختبر الطلب الفعلي في المنطقة.",
        confidence: { level: "متوسطة", sourcesCount: 2, assumptionsCount: 2, label: "الثقة: متوسطة — مبنية على خطتك وقواعد إدارة المخاطر" },
        sources: [
          { text: "كلامك: تفاصيل الخطة والميزانية (" + fmt(budget) + " ج) وأكبر مخاوفك", tag: "user" },
          { text: "خبرة مستشار القرارات في فشل التوسع السريع في السوق المصري", tag: "estimate" }
        ]
      };
    }

    const sim = runSimulation(Object.assign({}, inp, { mode: "breakeven" }));
    return {
      frameworkId: "breakeven",
      assistantId: "abu-elhesba",
      assistantName: "محلل الأرباح",
      title: sim.title,
      subtitle: sim.subtitle,
      metrics: sim.inputsSummary.map(function (x, idx) { return { label: x.label, value: x.value, accent: idx === 2 }; }),
      sections: [
        {
          heading: "ملخص التعادل",
          color: "#0B6B53",
          items: [
            { text: sim.verdict, source: "data", sourceLabel: "حساب تمارة" },
            { text: sim.assumptions, source: "estimate", sourceLabel: "افتراضات الحساب" }
          ]
        }
      ],
      assumptions: sim.assumptions,
      verdict: sim.verdict,
      confidence: sim.confidence,
      sources: sim.sources
    };
  }

  function answerQuestion(question, shopProfile, preferredAssistantId) {
    const shop = Object.assign({}, DEFAULT_SHOP, shopProfile || {});
    const assistantId = preferredAssistantId || classifyQuestion(question);
    const assistant = getAssistant(assistantId);
    const q = String(question || "").trim() || assistant.sampleQuestion;
    const nums = (q.match(/\d+(?:\.\d+)?/g) || []).map(Number);

    if (assistantId === "abu-elhesba") {
      if (/خصم|عرض/.test(q)) {
        const disc = nums.find(function (n) { return n >= 5 && n <= 70; }) || 20;
        const sim = runSimulation(Object.assign({}, shop, { mode: "discount", discountPct: disc }));
        return {
          assistant: assistant,
          question: q,
          routeNote: "تمارة حوّلت سؤالك لـ «" + assistant.name + "» لأنه سؤال أرقام وخصومات.",
          summary: sim.verdict,
          bullets: [
            "السعر بعد خصم " + disc + "% هيبقى " + fmt(sim.raw.newPrice) + " جنيه (هامش القطعة " + fmt(sim.raw.newPrice - shop.unitCost) + " جنيه).",
            "الربح المتوقع في 28 يوم: من " + fmt(sim.raw.cons.profit) + " ج (محافظ) لـ " + fmt(sim.raw.opt.profit) + " ج (متفائل) مقابل " + fmt(sim.raw.now.profit) + " ج دلوقتي.",
            sim.raw.neededUpliftPct !== null ? ("محتاج تزوّد البيع +" + sim.raw.neededUpliftPct + "% على الأقل عشان تحافظ على نفس ربحك.") : "الخصم ده أقل من التكلفة ومحتاج يتقلّل."
          ],
          confidence: sim.confidence,
          sources: sim.sources,
          ctaLabel: "افتح المحاكاة الكاملة",
          ctaView: "simulation",
          simulation: sim
        };
      }
      const proposed = nums.find(function (n) { return n > shop.unitCost && n !== shop.currentPrice; }) || shop.newPrice;
      const sim = runSimulation(Object.assign({}, shop, { mode: "price_change", newPrice: proposed }));
      return {
        assistant: assistant,
        question: q,
        routeNote: "تمارة اختارت «" + assistant.name + "» عشان يحسبها بأرقام " + shop.name + ".",
        summary: sim.verdict,
        bullets: [
          "دلوقتي (" + fmt(shop.currentPrice) + " ج): " + fmt(sim.raw.now.units) + " قطعة · إيراد " + fmt(sim.raw.now.revenue) + " ج · ربح " + fmt(sim.raw.now.profit) + " ج.",
          "محافظ (" + fmt(proposed) + " ج): " + fmt(sim.raw.cons.units) + " قطعة · إيراد " + fmt(sim.raw.cons.revenue) + " ج · ربح " + fmt(sim.raw.cons.profit) + " ج.",
          "متفائل (" + fmt(proposed) + " ج): " + fmt(sim.raw.opt.units) + " قطعة · إيراد " + fmt(sim.raw.opt.revenue) + " ج · ربح " + fmt(sim.raw.opt.profit) + " ج."
        ],
        confidence: sim.confidence,
        sources: sim.sources,
        ctaLabel: "عدّل الأرقام في المحاكاة",
        ctaView: "simulation",
        simulation: sim
      };
    }

    if (assistantId === "mizan-elseer") {
      const cost = nums.find(function (n) { return n >= 20 && n <= 10000; }) || shop.unitCost;
      const fw = runFramework("price_range", { shopName: shop.name, product: shop.product, unitCost: cost });
      return {
        assistant: assistant,
        question: q,
        routeNote: "تمارة اختارت «" + assistant.name + "» لأنه متخصص في تسعير المنتجات وحماية الهامش.",
        summary: fw.verdict,
        bullets: fw.metrics.map(function (m) { return m.label + ": " + m.value; }),
        confidence: fw.confidence,
        sources: fw.sources,
        ctaLabel: "افتح أداة نطاق السعر",
        ctaView: "frameworks",
        frameworkId: "price_range"
      };
    }

    if (assistantId === "elkashaf") {
      const fw = runFramework("pareto", { shopName: shop.name });
      return {
        assistant: assistant,
        question: q,
        routeNote: "تمارة اختارت «" + assistant.name + "» عشان يكشفلك الصورة الكاملة لـ " + shop.name + ".",
        summary: fw.verdict,
        bullets: fw.sections[0].items.map(function (x) { return x.text; }).concat(["تقدر تدخل أرقام منتجاتك الحقيقية في إطار تحليل 80/20 أو نقط القوة والضعف."]),
        confidence: fw.confidence,
        sources: fw.sources,
        ctaLabel: "افتح كارت محلل الأداء",
        ctaView: "frameworks",
        frameworkId: "swot"
      };
    }

    if (assistantId === "elmostashar") {
      const fw = runFramework("decision_matrix", { shopName: shop.name });
      return {
        assistant: assistant,
        question: q,
        routeNote: "تمارة اختارت «" + assistant.name + "» عشان يرتّبلك الاختيارات ويحميك من المخاطر.",
        summary: fw.verdict,
        bullets: fw.sections[0].items.map(function (x) { return x.text; }),
        confidence: fw.confidence,
        sources: fw.sources,
        ctaLabel: "افتح مصفوفة القرار",
        ctaView: "frameworks",
        frameworkId: "decision_matrix"
      };
    }

    if (assistantId === "sanea-elorood") {
      const bundlePrice = Math.round(shop.currentPrice * 1.85 / 5) * 5;
      const bundleProfit = bundlePrice - (shop.unitCost * 2);
      return {
        assistant: assistant,
        question: q,
        routeNote: "تمارة اختارت «" + assistant.name + "» عشان يصمم لك عرض يكسبك من غير ما يكسّر سعرك.",
        summary: "بدل خصم مباشر يأكل هامشك، اعمل عرض «اشتري قطعتين من " + shop.product + " بـ " + fmt(bundlePrice) + " جنيه بدل " + fmt(shop.currentPrice * 2) + "» — هتكسب " + fmt(bundleProfit) + " جنيه صافي في كل طلب وتضاعف حجم البيع.",
        bullets: [
          "نص إعلان جاهز: «عرض آخر الأسبوع في " + shop.name + "! خد قطعتين " + shop.product + " بـ " + fmt(bundlePrice) + " جنيه بس، ووفّر " + fmt(shop.currentPrice * 2 - bundlePrice) + " جنيه — المقاسات محدودة، ابعتلنا على واتساب دلوقتي.»",
          "هامش القطعتين في العرض: " + fmt(bundleProfit) + " جنيه (آمن ومربح).",
          "حدّد العرض بـ 72 ساعة بس عشان يخلق استعجال عند الزبون."
        ],
        confidence: { level: "عالية", sourcesCount: 2, assumptionsCount: 1, label: "الثقة: عالية — مبنية على سعر وتكلفة المنتج عندك" },
        sources: [
          { text: "بيانات " + shop.name + ": السعر (" + fmt(shop.currentPrice) + " ج) والتكلفة (" + fmt(shop.unitCost) + " ج)", tag: "data" },
          { text: "أسلوب العروض المربحة: رفع متوسط الفاتورة بدل حرق السعر", tag: "estimate" }
        ],
        ctaLabel: "شوف نسخة واتساب للعرض",
        ctaView: "whatsapp"
      };
    }

    return {
      assistant: assistant,
      question: q,
      routeNote: "تمارة اختارت «" + assistant.name + "» عشان يجهّزلك رد واتساب يقفل البيعة بشياكة.",
      summary: "لما الزبون يقول «غالي»، ما تدافعش ولا تنزّل السعر فوراً — وضّح الفرق في الخامة وادّيله اختيار تاني ذكي يحفظ قيمة شغلك.",
      bullets: [
        "رد جاهز للنسخ: «حقك تسأل يا فندم، " + shop.product + " ده خامته ممتازة وبيعيش معاك من غير ما يوبر أو يبهت. ولو حابب قيمة أعلى، عاملين عرض النهاردة على القطعتين هينزللك سعر القطعة بشكل ممتاز — تحب أبعتلك المقاسات المتاحة؟»",
        "رسالة متابعة بعد 24 ساعة: «مساء الخير يا فندم، حجزتلك المقاس اللي سألت عليه في محلنا لحد بالليل قبل ما يخلص — لو لسه محتاجه قولي.»",
        "تقدر تفعّل خدمة «مسؤول مبيعات واتساب» لوحدها بـ 179 جنيه في الشهر بدون ما تشترك في الباقة الكاملة."
      ],
      confidence: { level: "عالية", sourcesCount: 2, assumptionsCount: 1, label: "الثقة: عالية — مبنية على بيانات منتجك وأفضل ردود المبيعات" },
      sources: [
        { text: "بيانات " + shop.name + ": اسم المحل والمنتج (" + shop.product + ")", tag: "data" },
        { text: "قوالب إغلاق مبيعات واتساب في السوق المصري", tag: "estimate" }
      ],
      ctaLabel: "افتح شاشة واتساب",
      ctaView: "whatsapp"
    };
  }

  function buildWhatsAppPack(simResult, shopName) {
    const s = simResult || runSimulation(DEFAULT_SHOP);
    const shop = shopName || DEFAULT_SHOP.name;
    const rowsText = (s.rows || []).map(function (r) {
      return "• " + r.label + ": " + s.columns[0] + " " + r.values[0] + " | " + s.columns[1] + " " + r.values[1] + " | " + s.columns[2] + " " + r.values[2];
    }).join("\n");
    const ownerMsg = [
      "حسبتها لك لـ " + shop + " (على آخر 28 يوم):",
      s.title,
      "",
      rowsText,
      "",
      "الافتراضات: " + s.assumptions,
      "",
      s.verdict + " والقرار ليك.",
      "",
      s.confidence.label
    ].join("\n");

    const sourcesReply = "من بيانات محلك عندي:\n" + (s.sources || []).map(function (x) { return "• " + x.text; }).join("\n");

    return {
      shopName: shop,
      userQuestion: s.title + "؟",
      ownerMessage: ownerMsg,
      sourcesReply: sourcesReply,
      privacyNote: "الزبون اللي بيكلم رقم المحل عمره ما يشوف الأرقام دي ولا سطر الثقة. ده لصاحب المحل بس."
    };
  }

  function calculateCart(selectedIds, isBundle) {
    if (isBundle) {
      const fullSum = ASSISTANTS.reduce(function (s, a) { return s + a.priceEgp; }, 0);
      return {
        mode: "bundle",
        items: ASSISTANTS,
        subtotal: fullSum,
        discount: fullSum - BUNDLE_PRICE_EGP,
        total: BUNDLE_PRICE_EGP,
        savingsPct: Math.round(((fullSum - BUNDLE_PRICE_EGP) / fullSum) * 100),
        label: "باقة تمارة الكاملة (كل الـ 6 مساعدين + قناة واتساب)"
      };
    }
    const items = ASSISTANTS.filter(function (a) { return selectedIds.indexOf(a.id) !== -1; });
    const subtotal = items.reduce(function (s, a) { return s + a.priceEgp; }, 0);
    const discount = items.length >= 2 ? Math.round(subtotal * 0.15) : 0;
    const total = subtotal - discount;
    return {
      mode: items.length === 1 ? "single" : "custom",
      items: items,
      subtotal: subtotal,
      discount: discount,
      total: total,
      savingsPct: subtotal > 0 ? Math.round((discount / subtotal) * 100) : 0,
      label: items.length === 1
        ? ("خدمة واحدة فقط: " + items[0].name)
        : ("باقة مخصصة (" + items.length + " مساعدين)")
    };
  }

  return {
    ASSISTANTS: ASSISTANTS,
    FRAMEWORKS: FRAMEWORKS,
    DEFAULT_SHOP: DEFAULT_SHOP,
    BUNDLE_PRICE_EGP: BUNDLE_PRICE_EGP,
    fmt: fmt,
    pct: pct,
    getAssistant: getAssistant,
    classifyQuestion: classifyQuestion,
    runSimulation: runSimulation,
    runFramework: runFramework,
    answerQuestion: answerQuestion,
    buildWhatsAppPack: buildWhatsAppPack,
    calculateCart: calculateCart
  };
});
