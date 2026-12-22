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

const OFFER = "أدوات حساب الأرباح والمحاكاة مجانية بالكامل لأصحاب المحلات — واشترك في مساعدتك الذكية «تمارة» بـ 225 جنيه كل 28 يوم (شامل الضريبة 14%) لأول 100 مشترك مؤسس، بدلاً من 275 جنيه.";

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

test("Tamara is spelled with teh marbuta everywhere", function () {
  ["index.html", "app.js", "tamara-engine.js"].forEach(function (f) {
    const s = read(f);
    assert.ok(!s.includes("تمارا"), f + " has تمارا");
    assert.ok(!s.includes("طمارة"), f + " has طمارة");
  });
});

test("index.html cache-busts app files with ?v=3", function () {
  const s = read("index.html");
  ["app.js", "tamara-engine.js", "styles.css"].forEach(function (f) {
    assert.ok(s.includes(f + "?v=3"), f + " missing ?v=3");
  });
});

test("mobile bottom nav has a WhatsApp button", function () {
  const s = read("index.html");
  const start = s.indexOf('<nav class="bottom-nav"');
  assert.ok(start !== -1, "bottom-nav not found");
  const end = s.indexOf("</nav>", start);
  assert.ok(s.slice(start, end).includes('data-view="whatsapp"'));
});
