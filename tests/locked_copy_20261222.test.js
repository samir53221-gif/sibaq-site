"use strict";
// LOCKED (Ahmed t1756u, 22 Dec 2026 1:59 PM CST): approved home + pricing copy for the sibaq site.
// Replaces the earlier "one approved offer line" layout (22 Dec 2:33-2:57 AM CST tests).
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const read = function (f) { return fs.readFileSync(path.join(ROOT, f), "utf8"); };
const strip = function (h) { return h.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim(); };
const view = function (s, id) {
  const i = s.indexOf('id="' + id + '"');
  assert.ok(i !== -1, id + " missing");
  return s.slice(i, s.indexOf("</section>", i));
};

const HOME_TITLE = "أدوات مجانية لأصحاب المحلات";
const HOME_SUB = "احسب أرباحك وجرّب قراراتك قبل ما تنفّذها، مجانًا وبياناتك على جهازك فقط.";
const PRICING = [
  "اشتراك تمارة",
  "سعر المؤسسين (أول 100 مشترك): 300 جنيه كل 28 يوم",
  "السعر القياسي: 350 جنيه كل 28 يوم",
  "يشمل رصيد استخدام ذكي بقيمة 75 جنيه كل 28 يوم.",
  "الأسعار غير شاملة ضريبة القيمة المضافة (14%) ورسوم الدفع.",
  "التجديد يدوي كل 28 يوم، مع فترة سماح 7 أيام.",
  "اشترك الآن"
];
const TOPUP_TITLE = "باقات الشحن الإضافية";
const TOPUP_LINE = "متاحة في أي وقت بعد استهلاك رصيد الاشتراك. 100 جنيه · 200 جنيه · 500 جنيه، غير شاملة الضريبة ورسوم الدفع.";

test("LOCKED home copy (Ahmed 22 Dec 1:59 PM CST)", function () {
  const home = view(read("index.html"), "view-home");
  const h1 = home.match(/<h1 class="page-title">([\s\S]*?)<\/h1>/);
  assert.ok(h1 && strip(h1[1]) === HOME_TITLE, "home title");
  const sub = home.match(/<p class="page-subtitle">([\s\S]*?)<\/p>/);
  assert.ok(sub && strip(sub[1]) === HOME_SUB, "home subtitle");
  assert.ok(!home.includes('class="offer-line"'), "home still has the old offer line");
  assert.ok(!/300\s*جنيه|350\s*جنيه/.test(strip(home)), "home shows a subscription price");
});

test("LOCKED home buttons: «كلّم تمارة على الويب» -> app.sibaq.ai, «كلّم تمارة على تليجرام» -> AhmedTamara_bot", function () {
  const home = view(read("index.html"), "view-home");
  const web = home.match(/<a[^>]*>كلّم تمارة على الويب<\/a>/);
  assert.ok(web && web[0].includes('href="https://app.sibaq.ai"'), "web button");
  const tg = home.match(/<a[^>]*>كلّم تمارة على تليجرام<\/a>/);
  assert.ok(tg && tg[0].includes('href="https://t.me/AhmedTamara_bot"'), "telegram button");
});

test("LOCKED pricing copy and order (Ahmed 22 Dec 1:59 PM CST)", function () {
  const sec = view(read("index.html"), "view-pricing");
  let pos = -1;
  PRICING.forEach(function (t) {
    const i = sec.indexOf(t, pos + 1);
    assert.ok(i !== -1 && i > pos, "missing or out of order: " + t);
    pos = i;
  });
  // the VAT/fees note comes right after the price lines, inside the same plan card
  const card = sec.slice(sec.indexOf('class="card pricing-plan"'), sec.indexOf('id="subscribeBtn"'));
  assert.ok(card.includes(PRICING[1]) && card.includes(PRICING[2]) && card.includes(PRICING[4]), "note not in the plan card");
  assert.ok(!sec.includes("باقة تمارة الكاملة") && !sec.includes("اشتراك واحد بكل اللي في الموقع."), "old pricing heading left");
  assert.ok(!sec.includes('class="offer-line"'), "pricing still has the old offer line");
});

test("LOCKED subscribe button points to app.sibaq.ai, no invite codes", function () {
  const s = read("index.html");
  const sub = s.match(/<a[^>]*id="subscribeBtn"[^>]*>اشترك الآن<\/a>/);
  assert.ok(sub && sub[0].includes('href="https://app.sibaq.ai"'), "subscribeBtn");
  ["invite", "كود الدعوة", "كود دعوة", "?code=", "invite_code"].forEach(function (w) {
    assert.ok(!s.includes(w), "invite code reference: " + w);
  });
});

test("LOCKED top-ups: price only, approved line, no credit amounts", function () {
  const s = read("index.html");
  const i = s.indexOf('id="topupPacks"');
  assert.ok(i !== -1, "topupPacks missing");
  const card = s.slice(i, s.indexOf("</div>", i));
  assert.ok(card.includes(TOPUP_TITLE), "top-up title");
  assert.ok(card.includes(TOPUP_LINE), "top-up line");
  assert.ok(!card.includes('class="topup-item"'), "old per-pack items left");
});

test("LOCKED no top-up credit amounts, margins or breakdowns anywhere", function () {
  ["index.html", "app.js", "tamara-engine.js", "manifest.webmanifest"].forEach(function (f) {
    const s = read(f);
    ["بتديك", "بتدي ", "جنيه رصيد", "رصيد إضافي", "هامش الربح بتاعنا", "صافي للشركة", "صافي ربح", "محسوب من", "بعد خصم"].forEach(function (w) {
      assert.ok(!s.includes(w), f + " explains a price: " + w);
    });
    // the only usage-credit figure allowed is the approved 75 EGP subscription credit
    const m = s.match(/(\d+)\s*جنيه[^<،.]{0,20}رصيد|رصيد[^<،.]{0,30}?(\d+)\s*جنيه/g) || [];
    m.forEach(function (x) { assert.ok(x.includes("75"), f + " shows a credit amount: " + x); });
  });
});

test("LOCKED Tamara spelled تمارة: no تمارا / طمارة in any site file", function () {
  ["index.html", "app.js", "tamara-engine.js", "manifest.webmanifest"].forEach(function (f) {
    const s = read(f);
    assert.ok(!s.includes("تمارا"), f + " has تمارا");
    assert.ok(!s.includes("طمارة"), f + " has طمارة");
  });
  assert.ok(read("index.html").includes("تمارة"));
});

test("LOCKED no old prices (821 / 936 / 225 / 275 as subscription prices)", function () {
  ["index.html", "app.js", "tamara-engine.js", "manifest.webmanifest"].forEach(function (f) {
    const s = read(f);
    ["821", "936", "٨٢١", "٩٣٦"].forEach(function (w) { assert.ok(!s.includes(w), f + " has " + w); });
  });
});

test("LOCKED no auto-renewal wording anywhere", function () {
  ["app.js", "index.html", "tamara-engine.js"].forEach(function (f) {
    assert.ok(!/تجديد تلقائي كل|بيتجدد لوحده|يتجدد تلقائي|تتجدد تلقائي/.test(read(f)), f + " mentions auto-renewal");
  });
});
