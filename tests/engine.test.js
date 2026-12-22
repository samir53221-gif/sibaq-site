"use strict";
const test = require("node:test");
const assert = require("node:assert");
const E = require("../tamara-engine.js");

const NOUR = E.DEFAULT_SHOP;
const S1 = { name: "محل س", industry: "", isDemo: false, product: "س", currentPrice: 100, unitCost: 60, units56Days: 560, fixedCostsMonthly: 8400 };

function sim(over) {
  return E.runSimulation(Object.assign({
    mode: "price_change", product: S1.product, currentPrice: 100, newPrice: 110,
    unitCost: 60, units56Days: 560, fixedCostsMonthly: null, savedShop: S1
  }, over));
}
function triple(s) { return [s.units, s.revenue, s.profit]; }

// ---------- price change ----------
test("Nour price change 250 -> 275", function () {
  const r = E.runSimulation({ mode: "price_change", product: "التيشيرت القطن", currentPrice: 250, newPrice: 275, unitCost: 150, units56Days: 560, savedShop: NOUR });
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(triple(r.scenarios.now), [280, 70000, 28000]);
  assert.deepStrictEqual(triple(r.scenarios.conservative), [238, 65450, 29750]);
  assert.deepStrictEqual(triple(r.scenarios.optimistic), [266, 73150, 33250]);
  assert.strictEqual(r.calc.vStar, 20);
  assert.ok(r.verdict.includes("ما نزلتش أكتر من 20%"), r.verdict);
  assert.strictEqual(r.confidence.label, "الثقة: عالية — مبنية على 3 مصادر وافتراضين");
  assert.ok(Array.isArray(r.sources) && r.sources.length === 3);
  r.sources.forEach(function (s) { assert.strictEqual(typeof s, "string"); });
  assert.ok(Array.isArray(r.rows));
  assert.strictEqual(typeof r.assumptions, "string");
});

test("G-1 raise 100 -> 110", function () {
  const r = sim({});
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(triple(r.scenarios.now), [280, 28000, 11200]);
  assert.deepStrictEqual(triple(r.scenarios.optimistic), [266, 29260, 13300]);
  assert.deepStrictEqual(triple(r.scenarios.conservative), [238, 26180, 11900]);
  assert.strictEqual(r.calc.vStar, 20);
  assert.strictEqual(r.confidence.level, "عالية");
});

test("price cut 100 -> 90", function () {
  const r = sim({ newPrice: 90 });
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(triple(r.scenarios.conservative), [294, 26460, 8820]);
  assert.deepStrictEqual(triple(r.scenarios.optimistic), [322, 28980, 9660]);
  assert.strictEqual(r.calc.vStar, 33);
  assert.ok(r.verdict.includes("خفض السعر مكسب ليك بس لو المبيعات زادت 33% على الأقل"), r.verdict);
});

test("price change limits", function () {
  const big = sim({ newPrice: 250 });
  assert.strictEqual(big.ok, false);
  assert.strictEqual(big.error, "التغيير ده كبير على الحساب ده (المسموح من −50% لـ +100%). جرّب رقم تاني.");
  const zero = sim({ units56Days: 0 });
  assert.strictEqual(zero.ok, false);
  assert.ok(zero.error.includes("ما اتباعش"), zero.error);
  const noCost = sim({ unitCost: null });
  assert.strictEqual(noCost.ok, false);
  assert.strictEqual(noCost.error, "اكتب تكلفة القطعة (جنيه)");
  const same = sim({ newPrice: 100 });
  assert.strictEqual(same.ok, false);
  assert.strictEqual(same.error, "السعر الجديد زي الحالي");
  const noName = sim({ product: "  " });
  assert.strictEqual(noName.ok, false);
  assert.strictEqual(noName.error, "اكتب اسم المنتج");
  const neg = sim({ currentPrice: -5 });
  assert.strictEqual(neg.ok, false);
  assert.strictEqual(neg.error, "السعر دلوقتي (جنيه) لازم يكون رقم أكبر من صفر");
  const nan = sim({ newPrice: NaN });
  assert.strictEqual(nan.error, "اكتب السعر الجديد (جنيه)");
  assert.strictEqual(nan.confidence, undefined);
});

test("price change sources: other product -> all O", function () {
  const r = sim({ product: "شنطة" });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.confidence.level, "متوسطة");
  assert.deepStrictEqual(r.sources, ["كلامك: السعر", "كلامك: التكلفة", "كلامك: المبيعات"].sort(function (a, b) { return r.sources.indexOf(a) - r.sources.indexOf(b); }));
});

// ---------- offer ----------
test("G-2 percent 20% for 7 days", function () {
  const r = sim({ mode: "discount", newPrice: null, offerType: "percent", discountPct: 20, days: 7 });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.calc.Qd, 70);
  assert.strictEqual(r.calc.pd, 80);
  assert.strictEqual(r.calc.Gd, 2800);
  assert.strictEqual(r.scenarios.conservative.units, 77);
  assert.strictEqual(r.scenarios.conservative.profit, 1540);
  assert.strictEqual(r.scenarios.conservative.deltaProfit, -1260);
  assert.strictEqual(r.scenarios.conservative.u, 0.10);
  assert.strictEqual(r.scenarios.optimistic.units, 98);
  assert.strictEqual(r.scenarios.optimistic.profit, 1960);
  assert.strictEqual(r.scenarios.optimistic.deltaProfit, -840);
  assert.strictEqual(r.scenarios.optimistic.u, 0.40);
  assert.strictEqual(r.calc.uStar, 100);
  assert.strictEqual(r.confidence.label, "الثقة: عالية — مبنية على 3 مصادر وافتراضين");
  assert.ok(r.title.includes("7 أيام عرض"), r.title);
  assert.ok(r.verdict.includes("زادت 100% على الأقل"), r.verdict);
});

test("second item at 50% for 7 days", function () {
  const r = sim({ mode: "discount", newPrice: null, offerType: "second", k: 50, days: 7 });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.calc.d, 0.25);
  assert.strictEqual(r.calc.pd, 75);
  assert.strictEqual(r.scenarios.conservative.units, 77);
  assert.strictEqual(r.scenarios.optimistic.units, 98);
  assert.strictEqual(r.scenarios.conservative.profit, 1155);
  assert.strictEqual(r.scenarios.optimistic.profit, 1470);
  assert.strictEqual(r.scenarios.conservative.deltaProfit, -1645);
  assert.strictEqual(r.scenarios.optimistic.deltaProfit, -1330);
  assert.strictEqual(r.calc.uStar, 167);
  assert.strictEqual(r.confidence.label, "الثقة: متوسطة — مبنية على 3 مصادر و3 افتراضات");
  assert.ok(r.assumptions.includes("كل اللي بيستفيد بالعرض بيشتري اتنين"));
});

test("offer limits and margin", function () {
  assert.strictEqual(sim({ mode: "discount", offerType: "percent", discountPct: 20, days: 30 }).error, "أيام العرض من 1 لـ 28");
  assert.strictEqual(sim({ mode: "discount", offerType: "percent", discountPct: 80, days: 7 }).error, "نسبة الخصم لازم تبقى من 5% لـ 70%");
  assert.strictEqual(sim({ mode: "discount", offerType: "second", k: 5, days: 7 }).error, "نسبة خصم التانية من 10% لـ 100%");
  assert.strictEqual(sim({ mode: "discount", offerType: "percent", discountPct: null, days: 7 }).error, "اكتب نسبة الخصم (%)");
  const tiny = sim({ mode: "discount", offerType: "percent", discountPct: 20, days: 1, units56Days: 2 });
  assert.strictEqual(tiny.ok, false);
  assert.ok(tiny.error.includes("أيام العرض قليلة"), tiny.error);
  const m = sim({ mode: "discount", offerType: "percent", discountPct: 50, days: 7 });
  assert.ok(m.verdict.includes("الخصم ده أكبر من هامشك أو قده"), m.verdict);
});

// ---------- breakeven ----------
function be(over) {
  return E.runSimulation(Object.assign({ mode: "breakeven", product: "شنطة", currentPrice: 100, unitCost: 60, fixedCostsMonthly: 8400, units56Days: null, savedShop: NOUR }, over));
}
function hasWhereNow(r) { return r.items.some(function (it) { return it.text.includes("بتبيع حوالي"); }); }

test("G-3 other product", function () {
  const r = be({});
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.calc.BE, 210);
  assert.strictEqual(r.calc.perDay, 7);
  assert.strictEqual(hasWhereNow(r), false);
  assert.strictEqual(r.confidence.label, "الثقة: متوسطة — مبنية على 3 مصادر وافتراض واحد");
  assert.strictEqual(r.confidence.P, 6);
});

test("G-3 shop product with zero sales", function () {
  const shop = Object.assign({}, S1, { units56Days: 0 });
  const r = be({ product: "س", units56Days: 0, savedShop: shop });
  assert.strictEqual(r.calc.BE, 210);
  assert.strictEqual(r.calc.perDay, 7);
  assert.strictEqual(hasWhereNow(r), false);
  assert.strictEqual(r.confidence.label, "الثقة: عالية — مبنية على 3 مصادر وافتراض واحد");
});

test("G-11 shop product reaching breakeven", function () {
  const shop = Object.assign({}, S1, { units56Days: 392 });
  const r = be({ product: "س", units56Days: 392, savedShop: shop });
  assert.strictEqual(r.calc.M, 210);
  const texts = r.items.map(function (it) { return it.text; }).join("\n");
  assert.ok(texts.includes("بتبيع حوالي 210 في الشهر، ونقطة التعادل 210"), texts);
  assert.ok(texts.includes("واصل لنقطة التعادل"), texts);
  assert.strictEqual(r.confidence.label, "الثقة: عالية — مبنية على 4 مصادر وافتراض واحد");
});

test("Nour breakeven", function () {
  const r = be({ product: "التيشيرت القطن", currentPrice: 250, unitCost: 150, fixedCostsMonthly: 35000, units56Days: 560 });
  assert.strictEqual(r.calc.BE, 350);
  assert.strictEqual(r.calc.perDay, 12);
  assert.strictEqual(r.calc.M, 300);
  const texts = r.items.map(function (it) { return it.text; }).join("\n");
  assert.ok(texts.includes("تحت نقطة التعادل بـ 50"), texts);
});

test("breakeven p <= c", function () {
  const r = be({ currentPrice: 50, unitCost: 60 });
  assert.strictEqual(r.ok, true);
  assert.ok(r.verdict.includes("مفيش نقطة تعادل"), r.verdict);
  assert.strictEqual(r.confidence, null);
});

test("breakeven tags", function () {
  const r = be({ product: "التيشيرت القطن", currentPrice: 250, unitCost: 150, fixedCostsMonthly: 35000, units56Days: 560 });
  assert.strictEqual(r.items[0].tag, "من كلامك");
  assert.strictEqual(r.items[1].tag, "من بيانات محلك");
});

// ---------- frameworks ----------
test("G-4 decision matrix", function () {
  const base = { opt1: "فتح فرع تاني", opt2: "توسيع المحل الحالي", opt3: "", crit1: "التكلفة", crit2: "العائد", crit3: "", w1: 5, w2: 3, s11: 2, s12: 5, s21: 4, s22: 3 };
  const r = E.runFramework("decision_matrix", base);
  assert.strictEqual(r.ok, true);
  const totals = {};
  r.ranking.forEach(function (x) { totals[x.name] = x.total; });
  assert.strictEqual(totals["فتح فرع تاني"], 25);
  assert.strictEqual(totals["توسيع المحل الحالي"], 29);
  assert.ok(r.verdict.includes("الأعلى بالأرقام دي: توسيع المحل الحالي"), r.verdict);
  assert.strictEqual(r.confidence.label, "الثقة: متوسطة — مبنية على مصدرين ومن غير افتراضات");
  const tie = E.runFramework("decision_matrix", Object.assign({}, base, { s21: 2, s22: 5 }));
  assert.ok(tie.verdict.includes("الاختيارين متعادلين بالأرقام دي"), tie.verdict);
  const bad = E.runFramework("decision_matrix", Object.assign({}, base, { w1: 6 }));
  assert.strictEqual(bad.ok, false);
  const miss = E.runFramework("decision_matrix", Object.assign({}, base, { opt2: "" }));
  assert.strictEqual(miss.ok, false);
});

test("G-5 pareto", function () {
  const r = E.runFramework("pareto", { productsText: "أ: 5000\nب: 3000\nج: 1000\nد: 600\nه: 400" });
  assert.strictEqual(r.ok, true);
  assert.ok(r.verdict.includes("2 من 5 منتجات (40%) بيجيبوا 80% من إيرادك"), r.verdict);
  assert.strictEqual(r.confidence.label, "الثقة: متوسطة — مبنية على مصدر واحد ومن غير افتراضات");
  assert.deepStrictEqual(r.sources, ["بيانات محلك: مبيعات المنتجات اللي كتبتها"]);
  const lines = E.parseParetoLines("تيشيرت: 1,200\nجينز: 5000 جنيه\nشنط: ٢٠٠٠ج\nسطر من غير نقطتين\nصفر: 0");
  assert.deepStrictEqual(lines.map(function (x) { return x.amount; }), [1200, 5000, 2000]);
  const none = E.runFramework("pareto", { productsText: "مفيش" });
  assert.strictEqual(none.ok, false);
  assert.strictEqual(none.error, "اكتب كل منتج ومبيعاته في سطر، زي: تيشيرت: 5000");
});

test("SWOT", function () {
  const r = E.runFramework("swot", { strength: "ق", weakness: "ض", opportunity: "ف", threat: "ت", savedShop: NOUR });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.confidence.P, 11);
  assert.strictEqual(r.confidence.label, "الثقة: متوسطة — مبنية على 5 مصادر و3 افتراضات");
  assert.strictEqual(r.verdict, "والقرار في الآخر ليك.");
  const empty = E.runFramework("swot", { strength: "", weakness: " ", opportunity: "", threat: "", savedShop: NOUR });
  assert.strictEqual(empty.ok, false);
  assert.strictEqual(empty.error, "جاوب على سؤال واحد على الأقل");
});

test("price range", function () {
  const r = E.runFramework("price_range", { product: "الجاكيت الجديد", a: 490, b: 620, c2: 780, d: 950, savedShop: NOUR });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.confidence.label, "الثقة: ضعيفة — مبنية على مصدر واحد ومن غير افتراضات");
  assert.strictEqual(r.confidence.weakLines.length, 2);
  const own = E.runFramework("price_range", { product: "التيشيرت القطن", a: 150, b: 200, c2: 300, d: 400, savedShop: NOUR });
  const texts = own.items.map(function (it) { return it.text; }).join("\n");
  assert.ok(texts.includes("سعرك الحالي 250 جنيه: جوه النطاق"), texts);
  assert.strictEqual(own.confidence.label, "الثقة: متوسطة — مبنية على مصدرين ومن غير افتراضات");
  const bad = E.runFramework("price_range", { product: "x", a: 500, b: 400, c2: 600, d: 700, savedShop: NOUR });
  assert.strictEqual(bad.ok, false);
  assert.strictEqual(bad.error, "الأسعار لازم تكون من الأقل للأعلى بالترتيب ده");
});

test("premortem", function () {
  const one = E.runFramework("premortem", { plan: "خطة", reason1: "سبب", reason2: "" });
  assert.strictEqual(one.confidence.label, "الثقة: ضعيفة — مبنية على مصدر واحد وافتراضين");
  const two = E.runFramework("premortem", { plan: "خطة", reason1: "سبب", reason2: "سبب تاني" });
  assert.strictEqual(two.confidence.label, "الثقة: متوسطة — مبنية على مصدرين وافتراضين");
  assert.strictEqual(E.runFramework("premortem", { plan: "", reason1: "سبب" }).ok, false);
});

test("breakeven framework uses same engine", function () {
  const r = E.runFramework("breakeven", { product: "شنطة", currentPrice: 100, unitCost: 60, fixedCostsMonthly: 8400, units56Days: null, savedShop: NOUR });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.calc.BE, 210);
});

// ---------- confidenceGrade / tagItem / formatDays ----------
function src(n, type) {
  const out = [];
  for (let i = 0; i < n; i++) out.push({ type: type, key: type + i });
  return out;
}
test("confidenceGrade wording", function () {
  assert.strictEqual(E.confidenceGrade([], 0).label, "الثقة: ضعيفة — من غير مصادر، والدليل هنا قليل");
  assert.strictEqual(E.confidenceGrade([], 0).level, "ضعيفة");
  assert.strictEqual(E.confidenceGrade(src(1, "S"), 0).label, "الثقة: متوسطة — مبنية على مصدر واحد ومن غير افتراضات");
  assert.strictEqual(E.confidenceGrade(src(2, "S"), 1).label, "الثقة: عالية — مبنية على مصدرين وافتراض واحد");
  assert.strictEqual(E.confidenceGrade(src(3, "S"), 2).label, "الثقة: عالية — مبنية على 3 مصادر وافتراضين");
  assert.strictEqual(E.confidenceGrade(src(3, "S"), 3).label, "الثقة: متوسطة — مبنية على 3 مصادر و3 افتراضات");
  assert.strictEqual(E.confidenceGrade(src(11, "O"), 3).label, "الثقة: ضعيفة — مبنية على 11 مصدر و3 افتراضات");
  assert.strictEqual(E.confidenceGrade(src(1, "S"), 11).label, "الثقة: متوسطة — مبنية على مصدر واحد و11 افتراض");
  assert.strictEqual(E.confidenceGrade(src(1, "O"), 0).level, "ضعيفة");
  const dup = E.confidenceGrade([{ type: "S", key: "sales" }, { type: "S", key: "sales" }], 0);
  assert.strictEqual(dup.N, 1);
  assert.strictEqual(dup.P, 3);
  const weak = E.confidenceGrade(src(1, "O"), 0);
  assert.deepStrictEqual(weak.weakLines, ["خلي بالك: الدليل هنا قليل، الأحسن تتأكد قبل ما تاخد قرار", "تقدر تتأكد من مصدر رسمي أو من بيانات محلك"]);
  assert.deepStrictEqual(E.confidenceGrade(src(3, "S"), 0).weakLines, []);
});

test("tagItem", function () {
  assert.strictEqual(E.tagItem([]), "تقدير — محتاج تأكيد");
  assert.strictEqual(E.tagItem([{ type: "S", key: "sales" }]), "من بيانات محلك");
  assert.strictEqual(E.tagItem([{ type: "S", key: "sales" }, { type: "O", key: "q2" }]), "من كلامك");
  assert.strictEqual(E.tagItem([{ type: "L", key: "x" }]), "من كلامك");
});

test("formatDays", function () {
  assert.strictEqual(E.formatDays(1), "يوم عرض واحد");
  assert.strictEqual(E.formatDays(2), "يومين عرض");
  assert.strictEqual(E.formatDays(7), "7 أيام عرض");
  assert.strictEqual(E.formatDays(14), "14 يوم عرض");
});

test("normalizeText", function () {
  assert.strictEqual(E.normalizeText("١٬٢٠٠ ۳٫٥ ٪"), "1200 3.5 %");
  assert.strictEqual(E.normalizeText("أسعّره إلى ـ مجاناً"), "اسعره الي  مجانا");
  assert.strictEqual(E.normalizeText("1,200 تانية مستوى"), "1200 تانيه مستوي");
});

// ---------- reading ----------
const READ = [
  ["لو رفعت سعر التيشيرت لـ 280 هيحصل إيه؟", "price", { newPrice: 280, otherProduct: null }],
  ["لو رفعت السعر لـ ٢٨٠", "price", { newPrice: 280, otherProduct: null }],
  ["لو عملت خصم 20% لمدة أسبوع، هكسب ولا هخسر؟", "offer", { offerType: "percent", discountPct: 20, days: 7, daysAssumed: false }],
  ["عرض التانية بخصم 50% لمدة 10 أيام", "offer", { offerType: "second", k: 50, days: 10 }],
  ["لو عملت خصم ٢٠٪", "offer", { offerType: "percent", discountPct: 20, days: 7, daysAssumed: true }],
  ["الجاكيت الجديد تكلفته 420 جنيه، أسعّره بكام؟", "price_range", { pricingProduct: "الجاكيت" }],
  ["لو رفعت سعر الجاكيت لـ 500", "price", { newPrice: 500, otherProduct: "الجاكيت" }],
  ["إيه المنتجات اللي شايلة المحل؟", "pareto", {}],
  ["الزبون قالي غالي", "wa_sales", {}],
  ["أفتح فرع تاني ولا أوسّع؟", "matrix", {}],
  ["اعملّي عرض لآخر الأسبوع يحرّك الجواكيت الراكدة", "marketing", {}],
  ["إمتى أغطي مصاريفي؟", "breakeven", {}],
  ["hello", "general", {}],
  ["لو زودت السعر 30 جنيه", "price", { newPrice: null }],
  ["لو رفعت السعر الحالي 250", "price", { newPrice: null, otherProduct: null }],
  ["لو رفعت السعر إلى 300", "price", { newPrice: 300, otherProduct: null }],
  ["لو رفعت السعر لـ 300 على الجاكيت", "price", { newPrice: 300, otherProduct: "الجاكيت" }],
  ["لو عملت خصم 50 جنيه", "offer", { offerType: "percent", discountPct: null }]
];
const ROUTE_ASSISTANT = { price: "abu-elhesba", offer: "abu-elhesba", breakeven: "abu-elhesba", price_range: "mizan-elseer", pareto: "elkashaf", matrix: "elmostashar", marketing: "sanea-elorood", wa_sales: "modir-elmabeat", general: null };

READ.forEach(function (row) {
  test("parseQuestion: " + row[0], function () {
    const p = E.parseQuestion(row[0], NOUR);
    assert.strictEqual(p.route, row[1]);
    assert.strictEqual(p.assistantId, ROUTE_ASSISTANT[row[1]]);
    Object.keys(row[2]).forEach(function (k) {
      assert.strictEqual(p[k], row[2][k], k);
    });
    ["route", "assistantId", "newPrice", "offerType", "discountPct", "k", "days", "daysAssumed", "otherProduct", "pricingProduct"].forEach(function (k) {
      assert.ok(Object.prototype.hasOwnProperty.call(p, k), "missing " + k);
    });
    assert.strictEqual(E.classifyQuestion(row[0], NOUR), ROUTE_ASSISTANT[row[1]]);
  });
});

test("parseQuestion: offerType null outside offer", function () {
  const p = E.parseQuestion("لو رفعت السعر لـ 280", NOUR);
  assert.strictEqual(p.offerType, null);
  assert.strictEqual(p.discountPct, null);
  assert.strictEqual(p.k, null);
});

// ---------- answers ----------
test("answer: price with other product -> no calculation", function () {
  const a = E.answerQuestion("لو رفعت سعر الجاكيت لـ 500", NOUR, "", null);
  assert.strictEqual(a.simulation, null);
  assert.strictEqual(a.confidence, null);
  assert.strictEqual(a.summary, "الحساب السريع هنا على التيشيرت القطن بس. عشان الجاكيت افتح المحاكاة واكتب أرقامه.");
  assert.strictEqual(a.ctaView, "simulation");
  assert.strictEqual(a.ctaPrefill.product, "الجاكيت");
  assert.strictEqual(a.routeNote, "تمارة اختارت «محلل الأرباح».");
});

test("answer: price runs on shop data", function () {
  const a = E.answerQuestion("لو رفعت السعر لـ 275", NOUR, "", null);
  assert.ok(a.simulation && a.simulation.ok);
  assert.strictEqual(a.simulation.scenarios.conservative.units, 238);
  assert.strictEqual(a.confidence.label, "الثقة: عالية — مبنية على 3 مصادر وافتراضين");
});

test("answer: price without new price", function () {
  const a = E.answerQuestion("لو زودت السعر 30 جنيه", NOUR, "", null);
  assert.strictEqual(a.summary, "قولي السعر الجديد كام، زي: لو رفعت السعر لـ 280، أو حطه في المحاكاة.");
  assert.strictEqual(a.confidence, null);
});

test("answer: offer with assumed days", function () {
  const a = E.answerQuestion("لو عملت خصم ٢٠٪", NOUR, "", null);
  assert.ok(a.simulation && a.simulation.ok);
  assert.ok(a.bullets.indexOf("افترضت إن العرض 7 أيام، تقدر تغيّره في المحاكاة.") !== -1);
  assert.strictEqual(a.ctaPrefill.mode, "discount");
  assert.strictEqual(a.ctaPrefill.discountPct, 20);
  assert.strictEqual(a.ctaPrefill.days, 7);
  const ask = E.answerQuestion("لو عملت خصم 50 جنيه", NOUR, "", null);
  assert.strictEqual(ask.summary, "قولي نسبة الخصم كام، أو حطها في المحاكاة.");
});

test("answer: price range, wa_sales, marketing, general, matrix", function () {
  const pr = E.answerQuestion("الجاكيت الجديد تكلفته 420 جنيه، أسعّره بكام؟", NOUR, "", null);
  assert.ok(pr.summary.includes("نطاق سعر الجاكيت"));
  assert.strictEqual(pr.ctaPrefill.product, "الجاكيت");
  assert.strictEqual(pr.confidence, null);
  const wa = E.answerQuestion("الزبون قالي غالي", NOUR, "", null);
  assert.strictEqual(wa.summary, "لما الزبون يقول «غالي»، ما تدافعش ولا تنزّل السعر على طول. وضّح قيمة المنتج واسأله عن اللي محتاجه.");
  assert.deepStrictEqual(wa.bullets, [
    "رد جاهز: «حقك تسأل يا فندم. تحب أعرّفك إيه اللي في التيشيرت القطن يستاهل سعره، ولا أبعتلك المتاح؟»",
    "رسالة متابعة بعد يوم: «مساء الخير يا فندم، لو لسه محتاج التيشيرت القطن قولي وأنا أساعدك.»"
  ]);
  assert.strictEqual(wa.confidence, null);
  const mk = E.answerQuestion("اعملّي عرض لآخر الأسبوع يحرّك الجواكيت الراكدة", NOUR, "", null);
  assert.strictEqual(mk.summary, "بدل خصم مباشر ياكل هامشك، فكّر في عرض «التانية بخصم» على التيشيرت القطن.");
  assert.strictEqual(mk.ctaPrefill.offerType, "second");
  assert.ok(!/\d/.test(mk.summary + mk.bullets.join("")));
  const g = E.answerQuestion("hello", NOUR, "", null);
  assert.strictEqual(g.assistant.id, "tamara");
  assert.strictEqual(g.routeNote, "");
  assert.strictEqual(g.summary, "أقدر أحسبلك تغيير سعر، أو عرض وخصم، أو نقطة التعادل، أو أفتحلك إطار تفكير. اكتبلي القرار بالأرقام، زي: لو رفعت السعر لـ 280.");
  const mx = E.answerQuestion("أفتح فرع تاني ولا أوسّع؟", NOUR, "", null);
  assert.strictEqual(mx.summary, "عشان أقارن محتاجة الاختيارات والمعايير والدرجات.");
  assert.strictEqual(mx.confidence, null);
});

test("answer: chosen assistant replies in its own way", function () {
  const a = E.answerQuestion("hello", NOUR, "modir-elmabeat", null);
  assert.strictEqual(a.assistant.id, "modir-elmabeat");
  assert.strictEqual(a.routeNote, "«مسؤول مبيعات واتساب» بيرد على سؤالك.");
  assert.ok(a.summary.startsWith("لما الزبون يقول"));
  const b = E.answerQuestion("لو رفعت السعر لـ 275", NOUR, "abu-elhesba", null);
  assert.strictEqual(b.routeNote, "«محلل الأرباح» بيرد على سؤالك.");
  assert.ok(b.simulation && b.simulation.ok);
});

test("answer: pareto in demo, real with lines, real without lines", function () {
  const demo = E.answerQuestion("إيه المنتجات اللي شايلة المحل؟", NOUR, "", null);
  assert.ok(demo.summary.startsWith("على مثال نور:"), demo.summary);
  assert.ok(demo.confidence);
  const real = E.answerQuestion("إيه المنتجات اللي شايلة المحل؟", S1, "", ["أ: 5000", "ب: 3000", "ج: 1000", "د: 600", "ه: 400"]);
  assert.ok(real.summary.includes("2 من 5 منتجات"), real.summary);
  const none = E.answerQuestion("إيه المنتجات اللي شايلة المحل؟", S1, "", null);
  assert.strictEqual(none.summary, "اكتب مبيعات منتجاتك في إطار 80/20 وأنا أحسبهالك.");
  assert.strictEqual(none.confidence, null);
});

test("answer: uses saved shop as is (no Nour fill-in)", function () {
  const a = E.answerQuestion("لو رفعت السعر لـ 110", S1, "", null);
  assert.strictEqual(a.simulation.scenarios.now.units, 280);
  assert.strictEqual(a.simulation.scenarios.now.revenue, 28000);
});

// ---------- WhatsApp ----------
test("whatsapp pack", function () {
  const ex = E.buildWhatsAppPack(null);
  assert.ok(ex.ownerMessage.startsWith("مثال نور:\nحسبتها لك على 28 يوم:"), ex.ownerMessage);
  assert.ok(ex.sourcesReply.startsWith("المصادر:"));
  const d = sim({ mode: "discount", offerType: "percent", discountPct: 20, days: 7 });
  const pk = E.buildWhatsAppPack(d);
  assert.ok(pk.ownerMessage.startsWith("حسبتها لك على 7 أيام عرض:"), pk.ownerMessage);
  assert.ok(pk.ownerMessage.includes("والقرار ليك."));
  const b = be({});
  assert.ok(E.buildWhatsAppPack(b).ownerMessage.startsWith("حسبتها لك في الشهر:"));
});

test("removed pricing exports", function () {
  assert.strictEqual(E.BUNDLE_PRICE_EGP, undefined);
  assert.strictEqual(E.calculateCart, undefined);
  assert.strictEqual(E.PLAN_PRICE_EGP, undefined); // old 936 price removed (lead-magnet change)
  assert.strictEqual(E.PLAN_PERIOD_DAYS, 28);
  E.ASSISTANTS.forEach(function (a) { assert.strictEqual(a.priceEgp, undefined); });
});

test("validateShop", function () {
  const ok = E.validateShop({ name: "محلي", industry: "", product: "شنطة", currentPrice: 100, unitCost: 60, units56Days: 0, fixedCostsMonthly: 5000 });
  assert.strictEqual(ok.ok, true);
  assert.strictEqual(ok.shop.isDemo, false);
  assert.strictEqual(E.validateShop({ name: "محلي", product: "شنطة", currentPrice: 100, unitCost: 60, units56Days: 1.5, fixedCostsMonthly: 5000 }).ok, false);
  assert.strictEqual(E.validateShop({ name: "محلي", product: "شنطة", currentPrice: 100, unitCost: 60, units56Days: 10, fixedCostsMonthly: 0 }).error, "مصاريف ثابتة في الشهر (جنيه) لازم يكون رقم أكبر من صفر");
  assert.strictEqual(E.validateShop({ name: "محلي", product: "شنطة", currentPrice: 100, unitCost: -1, units56Days: 10, fixedCostsMonthly: 10 }).error, "تكلفة القطعة (جنيه) لازم يكون صفر أو أكتر");
});
