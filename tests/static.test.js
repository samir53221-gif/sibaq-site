"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const FILES = ["app.js", "tamara-engine.js", "index.html"];
const read = function (f) { return fs.readFileSync(path.join(ROOT, f), "utf8"); };

const NETWORK = ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "/api/", "action="];
const PRICES = ["499", "1,154", "1154", "57%", "خصم 15%", "بخصم 15%", "ج/شهر", "جنيه / شهر", "priceEgp", "coWa", "coMethod"];
const INVENTED = ["الحد الأدنى الآمن", "مناسبة لأغلب", "آمن ومربح", "تضاعف حجم البيع", "المقاسات محدودة", "عاملين عرض", "البديل الأذكى", "179 جنيه", "اشترِ"];

FILES.forEach(function (f) {
  test(f + " has no network calls", function () {
    const s = read(f);
    NETWORK.forEach(function (w) { assert.ok(!s.includes(w), f + " contains " + w); });
  });
  test(f + " has no unapproved prices or checkout fields", function () {
    const s = read(f);
    PRICES.forEach(function (w) { assert.ok(!s.includes(w), f + " contains " + w); });
  });
  test(f + " has no invented claims", function () {
    const s = read(f);
    INVENTED.forEach(function (w) { assert.ok(!s.includes(w), f + " contains " + w); });
  });
});

const OFFER = "أدوات حساب الأرباح والمحاكاة مجانية بالكامل لأصحاب المحلات — تمارة بـ 300 جنيه كل 28 يوم لأول 100 مشترك (سعر المؤسسين)، وبعدهم 350 جنيه — الأسعار غير شاملة ضريبة القيمة المضافة (14%) ورسوم الدفع، ويشمل الاشتراك رصيد استخدام ذكي بقيمة 75 جنيه كل 28 يوم مع إمكانية شحن باقات إضافية في أي وقت.";

test("index.html shows the one approved offer line", function () {
  assert.ok(read("index.html").includes(OFFER));
});

test("old prices and old booking phrases are gone", function () {
  ["index.html", "app.js", "tamara-engine.js"].forEach(function (f) {
    const s = read(f);
    ["936", "821", "لسه مش مفتوح", "لسه بيتحدد", "planModal", "planInfoBtn"].forEach(function (w) {
      assert.ok(!s.includes(w), f + " contains " + w);
    });
  });
});

test("demo ask box is replaced by web + Telegram CTA", function () {
  const s = read("index.html");
  ['id="askForm"', 'id="askInput"', "starter-chip", "composer-wrap"].forEach(function (w) {
    assert.ok(!s.includes(w), "index.html still has " + w);
  });
  assert.ok(s.includes('id="tamaraCta"'));
  assert.ok(s.includes('href="https://app.sibaq.ai"'));
  assert.ok(s.includes('href="https://t.me/AhmedTamara_bot"'));
});

test("subscribe buttons link straight to the web app", function () {
  const s = read("index.html");
  const sub = s.match(/<a[^>]*id="subscribeBtn"[^>]*>/);
  assert.ok(sub && sub[0].includes('href="https://app.sibaq.ai"'), "subscribeBtn");
  const see = s.match(/<a[^>]*>شوف الاشتراك ←<\/a>/);
  assert.ok(see && see[0].includes('href="https://app.sibaq.ai"'), "شوف الاشتراك");
  assert.ok(!s.includes('data-go="pricing">شوف الاشتراك'));
});

test("footer keeps legal identity and legal links", function () {
  const s = read("index.html");
  const i = s.indexOf('<footer class="site-footer"');
  assert.ok(i !== -1, "footer missing");
  const f = s.slice(i, s.indexOf("</footer>", i));
  assert.ok(f.includes("MAZALLA LLC"));
  assert.ok(f.includes("سباق للذكاء الاصطناعي"));
  ["https://sibaq.ai/privacy/", "https://sibaq.ai/terms/"].forEach(function (u) { assert.ok(f.includes(u), u); });
});

test("simulator and frameworks say data stays on the device", function () {
  const s = read("index.html");
  ["view-simulation", "view-frameworks"].forEach(function (v) {
    const i = s.indexOf('id="' + v + '"');
    const sec = s.slice(i, s.indexOf("</section>", i));
    assert.ok(sec.includes("بياناتك بتتحفظ على جهازك بس"), v);
  });
});

test("no old subscription price (225 / 275) is left", function () {
  ["index.html", "app.js", "tamara-engine.js", "manifest.webmanifest"].forEach(function (f) {
    const s = read(f);
    assert.ok(!/225\s*جنيه/.test(s) && !s.includes("بـ225"), f + " has 225");
    // 275 is allowed only as the simulator sample new price
    const allowed = ['id="simNewPrice" type="text" inputmode="decimal" value="275"', "newPrice: 275"];
    let rest = s;
    allowed.forEach(function (a) { rest = rest.split(a).join(""); });
    assert.ok(!rest.includes("275"), f + " has 275 outside the simulator sample");
  });
  ["300", "350"].forEach(function (n) { assert.ok(OFFER.includes(n), "offer missing " + n); });
});

test("Tamara is spelled with teh marbuta everywhere", function () {
  ["index.html", "app.js", "tamara-engine.js"].forEach(function (f) {
    const s = read(f);
    assert.ok(!s.includes("تمارا"), f + " has تمارا");
    assert.ok(!s.includes("طمارة"), f + " has طمارة");
  });
});

test("index.html cache-busts app files with ?v=4", function () {
  const s = read("index.html");
  ["app.js", "tamara-engine.js", "styles.css"].forEach(function (f) {
    assert.ok(s.includes(f + "?v=4"), f + " missing ?v=4");
  });
});

test("mobile bottom nav has a WhatsApp button", function () {
  const s = read("index.html");
  const start = s.indexOf('<nav class="bottom-nav"');
  assert.ok(start !== -1, "bottom-nav not found");
  const end = s.indexOf("</nav>", start);
  assert.ok(s.slice(start, end).includes('data-view="whatsapp"'));
});

const VAT_NOTE = "غير شامل ضريبة القيمة المضافة (14%) ورسوم الدفع";

test("approved price line (Ahmed 22 Dec 2:33 AM CST) appears in both offer places", function () {
  const s = read("index.html");
  const approved = "تمارة بـ 300 جنيه كل 28 يوم لأول 100 مشترك (سعر المؤسسين)، وبعدهم 350 جنيه — الأسعار غير شاملة ضريبة القيمة المضافة (14%) ورسوم الدفع، ويشمل الاشتراك رصيد استخدام ذكي بقيمة 75 جنيه كل 28 يوم مع إمكانية شحن باقات إضافية في أي وقت.";
  assert.ok(s.includes(approved));
  assert.strictEqual(s.split('class="offer-line"').length - 1, 2);
  assert.strictEqual(s.split(OFFER).length - 1, 2);
});

test("no text says the price includes tax", function () {
  ["index.html", "app.js", "tamara-engine.js", "manifest.webmanifest"].forEach(function (f) {
    const s = read(f);
    ["شامل الضريبة", "شاملة الضريبة", "بدلاً من 275"].forEach(function (w) {
      assert.ok(!s.includes(w), f + " contains " + w);
    });
    // "شامل ضريبة" is allowed only as "غير شامل/شاملة ضريبة"
    const re = /(?<!غير )شامل[ة]? ضريبة/g;
    assert.ok(!re.test(s), f + " says the price includes tax");
  });
});

test("the not-including-tax note sits next to every price", function () {
  const s = read("index.html");
  // offer lines (home CTA + pricing page) carry the approved line, which contains the note
  const offers = s.match(/<p class="offer-line"[^>]*>[\s\S]*?<\/p>/g) || [];
  assert.strictEqual(offers.length, 2);
  offers.forEach(function (o) { assert.ok(o.includes("غير شاملة ضريبة القيمة المضافة (14%) ورسوم الدفع"), "offer line without note"); });
  // every top-up carries the note in the same item
  const items = s.match(/<li class="topup-item"[\s\S]*?<\/li>/g) || [];
  assert.strictEqual(items.length, 3);
  items.forEach(function (it) { assert.ok(it.includes(VAT_NOTE), "top-up without note: " + it); });
  ["100", "200", "500"].forEach(function (price, i) {
    assert.ok(items[i].includes("باقة " + price + " جنيه"), "top-up " + price);

  });
  // any other visible text block that shows a subscription/top-up price must carry the note too
  const visible = s.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)[\s\S]*?<\/\1>/g, "");
  const blocks = visible.match(/<(p|li)\b[^>]*>(?:(?!<\/\1>)[\s\S])*<\/\1>/g) || [];
  blocks.forEach(function (b) {
    const txt = b.replace(/<[^>]*>/g, "");
    if (/(225|275|300|350|100|200|500)\s*جنيه/.test(txt) && /اشتراك|مشترك|باقة|شحن/.test(txt)) {
      assert.ok(/غير شامل[ة]? ضريبة القيمة المضافة \(14%\) ورسوم الدفع/.test(txt), "price without note: " + txt);
    }
  });
});

test("approved line has the space after بـ exactly as Ahmed wrote it (2:37 AM CST circular)", function () {
  const s = read("index.html");
  assert.ok(!s.includes("بـ300") && !OFFER.includes("بـ300"), "missing space after بـ");
  assert.strictEqual(s.split("تمارة بـ 300 جنيه").length - 1, 2);
});

test("pricing page says 7-day grace and no auto-renewal", function () {
  const s = read("index.html");
  const i = s.indexOf('id="view-pricing"');
  const sec = s.slice(i, s.indexOf("</section>", i));
  assert.ok(sec.includes("فترة السماح 7 أيام، وبدون تجديد تلقائي."), "renewal note missing");
  ["app.js", "index.html", "tamara-engine.js"].forEach(function (f) {
    assert.ok(!/تجديد تلقائي كل|بيتجدد لوحده|يتجدد تلقائي/.test(read(f)), f + " mentions auto-renewal");
  });
});

test("home CTA: web button says «كلّم تمارة على الويب» and links app.sibaq.ai; Telegram button unchanged (Ahmed 22 Dec 2:49 AM CST)", function () {
  const s = read("index.html");
  assert.ok(!s.includes("افتح تمارة على الويب"), "old web button text");
  const web = s.match(/<a[^>]*>كلّم تمارة على الويب<\/a>/);
  assert.ok(web && web[0].includes('href="https://app.sibaq.ai"'), "web button");
  const tg = s.match(/<a[^>]*>كلّم تمارة على تليجرام<\/a>/);
  assert.ok(tg && tg[0].includes('href="https://t.me/AhmedTamara_bot"'), "telegram button");
});

test("top-ups show only the pack price and the not-including-tax note; no credit amount or price breakdown (Ahmed 22 Dec 2:57 AM CST)", function () {
  const s = read("index.html");
  const items = s.match(/<li class="topup-item"[\s\S]*?<\/li>/g) || [];
  assert.strictEqual(items.length, 3);
  ["100", "200", "500"].forEach(function (price, i) {
    const txt = items[i].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    assert.strictEqual(txt, "باقة " + price + " جنيه غير شامل ضريبة القيمة المضافة (14%) ورسوم الدفع", "top-up text: " + txt);
  });
  // strip the approved offer lines (Ahmed's own wording mentions the 75 EGP usage credit), then no breakdown anywhere
  ["index.html", "app.js", "tamara-engine.js", "manifest.webmanifest"].forEach(function (f) {
    let rest = read(f).replace(/<p class="offer-line"[^>]*>[\s\S]*?<\/p>/g, "");
    ["بتديك", "بتدي ", "رصيد استخدام", "جنيه رصيد", "هامش الربح بتاعنا", "صافي للشركة", "صافي ربح", "محسوب من", "بعد خصم"].forEach(function (w) {
      assert.ok(!rest.includes(w), f + " explains a price: " + w);
    });
  });
});
