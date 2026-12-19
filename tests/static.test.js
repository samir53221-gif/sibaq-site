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

test("index.html shows the approved plan price", function () {
  assert.ok(read("index.html").includes("936 جنيه كل 28 يوم"));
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
