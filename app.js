/* SIBAQ x Tamara Interactive Frontend */
(function () {
  "use strict";
  const E = window.TamaraEngine;
  const STORAGE_SHOP = "sibaq_shop_v2";
  const STORAGE_SAVED = "sibaq_saved_v2";

  const state = {
    view: "home",
    shop: loadShop(),
    selectedAssistantId: "", // empty = Tamara auto-routes
    simMode: "price_change",
    lastSim: null,
    activeFramework: "swot",
    cartIds: ["abu-elhesba"],
    cartBundle: false,
    saved: loadSaved()
  };

  function loadShop() {
    try {
      const raw = localStorage.getItem(STORAGE_SHOP);
      if (raw) return Object.assign({}, E.DEFAULT_SHOP, JSON.parse(raw));
    } catch {}
    return Object.assign({}, E.DEFAULT_SHOP);
  }

  function saveShop() {
    try { localStorage.setItem(STORAGE_SHOP, JSON.stringify(state.shop)); } catch {}
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      {
        type: "محاكاة · تغيير سعر",
        when: "النهاردة",
        title: "التيشيرت القطن من 250 لـ 275 جنيه",
        confidence: "الثقة: عالية — مبنية على 3 مصادر وافتراضين",
        view: "simulation"
      },
      {
        type: "كارت · نقط القوة والضعف",
        when: "امبارح",
        title: "محل نور كله",
        confidence: "الثقة: متوسطة — مبنية على 5 مصادر و3 افتراضات",
        view: "frameworks"
      }
    ];
  }

  function pushSaved(entry) {
    state.saved.unshift(entry);
    if (state.saved.length > 8) state.saved.pop();
    try { localStorage.setItem(STORAGE_SAVED, JSON.stringify(state.saved)); } catch {}
    renderSavedHistory();
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function apiPost(path, payload, fallbackFn) {
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok) return data;
      }
    } catch {}
    return fallbackFn();
  }

  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".view").forEach(function (v) {
      v.classList.toggle("active", v.id === "view-" + viewName);
    });
    document.querySelectorAll("[data-view]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
    });
    if (viewName === "whatsapp") renderWhatsApp();
    if (viewName === "pricing") renderPricing();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function syncShopUI() {
    document.getElementById("headerShopName").textContent = state.shop.name;
    document.getElementById("sidebarShopName").textContent = state.shop.name;
    const barText = document.getElementById("demoBarText");
    if (state.shop.isDemo) {
      barText.textContent = "مثال توضيحي: «" + state.shop.name + "» (" + state.shop.industry + ") — والأرقام وهمية للتجربة";
    } else {
      barText.textContent = "شغال دلوقتي بأرقام محلك الحقيقية: «" + state.shop.name + "» (" + state.shop.industry + ")";
    }
    // Sync simulation form defaults
    document.getElementById("simProduct").value = state.shop.product;
    document.getElementById("simCurrentPrice").value = state.shop.currentPrice;
    document.getElementById("simNewPrice").value = state.shop.newPrice;
    document.getElementById("simUnitCost").value = state.shop.unitCost;
    document.getElementById("simUnits56").value = state.shop.units56Days;
    document.getElementById("simFixedCosts").value = state.shop.fixedCostsMonthly;
  }

  function renderComposerPills() {
    const mount = document.getElementById("composerPills");
    let html = '<button type="button" class="pill ' + (!state.selectedAssistantId ? "active" : "") + '" data-pick="">تمارة تختار تلقائي</button>';
    E.ASSISTANTS.forEach(function (a) {
      const act = state.selectedAssistantId === a.id ? "active" : "";
      html += '<button type="button" class="pill ' + act + '" data-pick="' + a.id + '">' + esc(a.name) + "</button>";
    });
    mount.innerHTML = html;
    mount.querySelectorAll("[data-pick]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.selectedAssistantId = b.getAttribute("data-pick");
        renderComposerPills();
      });
    });
  }

  async function runAsk(questionText, preferredId) {
    const q = (questionText || document.getElementById("askInput").value || "").trim();
    const mount = document.getElementById("homeAnswerMount");
    mount.innerHTML = '<div class="card answer-card"><p style="margin:0; font-size:13.5px; color:var(--ink-muted);">تمارة بتحسبها على أرقام ' + esc(state.shop.name) + '...</p></div>';

    const data = await apiPost(
      "/api/tamara/ask",
      { question: q, shopProfile: state.shop, assistantId: preferredId || state.selectedAssistantId || undefined },
      function () {
        return { ok: true, result: E.answerQuestion(q, state.shop, preferredId || state.selectedAssistantId || undefined) };
      }
    );

    const r = data.result;
    if (r.simulation) state.lastSim = r.simulation;
    const provId = "prov-" + Date.now();
    const bulletsHtml = (r.bullets || []).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
    const sourcesHtml = (r.sources || []).map(function (s) {
      const cls = s.tag === "data" ? "tag-data" : s.tag === "user" ? "tag-user" : "tag-estimate";
      const lbl = s.tag === "data" ? "بيانات المحل" : s.tag === "user" ? "من كلامك" : "تقدير";
      return '<li><span class="tag ' + cls + '">' + lbl + "</span> " + esc(s.text) + "</li>";
    }).join("");

    const aiExtra = r.aiExtraNote
      ? '<div style="margin-top:8px; padding:9px 11px; background:#FBF1D9; border-radius:10px; font-size:13px;"><strong>إضافة ذكاء تمارة:</strong> ' + esc(r.aiExtraNote) + "</div>"
      : "";

    mount.innerHTML =
      '<div class="card answer-card">' +
        '<div class="answer-head">' +
          '<span class="agent-disc" style="background:' + r.assistant.tint + "; color:" + r.assistant.color + ';">' + (r.assistant.icon ? r.assistant.icon.replace(/__S__/g, "17") : esc(r.assistant.name.charAt(0))) + "</span>" +
          '<div><strong style="display:block; font-size:14.5px;">' + esc(r.assistant.name) + ' · تمارة</strong><span style="font-size:12px; color:var(--ink-muted);">' + esc(r.assistant.role) + "</span></div>" +
          '<button type="button" class="btn-outline" style="margin-right:auto; padding:5px 9px; font-size:11.5px;" data-buy-one="' + r.assistant.id + '">اشترِ ' + esc(r.assistant.name) + " لوحده</button>" +
        "</div>" +
        '<p class="route-note">' + esc(r.routeNote) + "</p>" +
        '<div class="answer-summary">' + esc(r.summary) + "</div>" +
        '<ul class="answer-bullets">' + bulletsHtml + "</ul>" +
        aiExtra +
        '<div class="trust-badge">' + esc(r.confidence.label) + "</div>" +
        '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">' +
          '<button type="button" class="btn-primary" style="flex:1;" id="answerGoCta">' + esc(r.ctaLabel) + "</button>" +
          '<button type="button" class="btn-outline" data-toggle-prov="' + provId + '">جبتي الكلام ده منين؟</button>' +
        "</div>" +
        '<div class="provenance-box" id="' + provId + '"><strong>مصادر النتيجة:</strong><ul>' + sourcesHtml + "</ul></div>" +
      "</div>";

    mount.querySelector("[data-toggle-prov]").addEventListener("click", function () {
      document.getElementById(provId).classList.toggle("open");
    });
    mount.querySelector("[data-buy-one]").addEventListener("click", function () {
      openSingleServicePurchase(r.assistant.id);
    });
    document.getElementById("answerGoCta").addEventListener("click", function () {
      if (r.frameworkId) {
        state.activeFramework = r.frameworkId;
        renderFrameworks();
      }
      switchView(r.ctaView || "simulation");
    });
  }

  function renderSavedHistory() {
    const mount = document.getElementById("savedHistoryMount");
    document.getElementById("savedCountLabel").textContent = state.saved.length + " محفوظات";
    mount.innerHTML = state.saved.map(function (item) {
      return (
        '<div class="saved-item">' +
          '<div class="saved-meta"><span>' + esc(item.type) + "</span><span>" + esc(item.when) + "</span></div>" +
          '<strong style="font-size:14px;">' + esc(item.title) + "</strong>" +
          '<span style="font-size:12px; color:var(--emerald-dark);">' + esc(item.confidence) + "</span>" +
        "</div>"
      );
    }).join("");
  }

  function renderAssistants() {
    const grid = document.getElementById("assistantsGrid");
    grid.innerHTML = E.ASSISTANTS.map(function (a) {
      const toolsHtml = a.tools.map(function (t) {
        return '<div class="tool-item"><strong>' + esc(t.name) + "</strong><span>" + esc(t.desc) + "</span></div>";
      }).join("");
      return (
        '<article class="agent-card">' +
          '<div class="agent-top">' +
            '<div class="agent-id-block">' +
              '<span class="agent-emblem" style="background:' + a.tint + "; color:" + a.color + ';">' + (a.icon ? a.icon.replace(/__S__/g, "24") : esc(a.name.charAt(0))) + "</span>" +
              '<div><h3 style="font-size:16px;">' + esc(a.name) + '</h3><span style="font-size:12.5px; color:var(--ink-muted);">' + esc(a.role) + "</span></div>" +
            "</div>" +
            '<span class="price-pill">' + E.fmt(a.priceEgp) + " ج/شهر</span>" +
          "</div>" +
          '<p style="margin:0; font-size:13.5px; color:var(--ink);">' + esc(a.tagline) + "</p>" +
          '<p class="agent-belief" style="border-right-color:' + a.color + ';">' + esc(a.belief) + "</p>" +
          '<div style="font-size:12px; color:var(--ink-muted);">مثال سؤال: «' + esc(a.sampleQuestion) + "»</div>" +
          '<button type="button" class="tools-toggle" data-tools="' + a.id + '"><span>الأدوات (' + a.tools.length + ')</span><span>▾</span></button>' +
          '<div class="tools-list" id="tools-' + a.id + '">' + toolsHtml + "</div>" +
          '<div class="agent-actions">' +
            '<button type="button" class="btn-secondary" data-try-agent="' + a.id + '">جرّب المساعد</button>' +
            '<button type="button" class="btn-primary" data-buy-agent="' + a.id + '">اشترِ لوحده</button>' +
          "</div>" +
        "</article>"
      );
    }).join("");

    grid.querySelectorAll("[data-tools]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-tools");
        document.getElementById("tools-" + id).classList.toggle("open");
      });
    });
    grid.querySelectorAll("[data-try-agent]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const a = E.getAssistant(btn.getAttribute("data-try-agent"));
        state.selectedAssistantId = a.id;
        renderComposerPills();
        document.getElementById("askInput").value = a.sampleQuestion;
        switchView("home");
        runAsk(a.sampleQuestion, a.id);
      });
    });
    grid.querySelectorAll("[data-buy-agent]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openSingleServicePurchase(btn.getAttribute("data-buy-agent"));
      });
    });
  }

  function renderFrameworks() {
    const grid = document.getElementById("frameworksGrid");
    grid.innerHTML = E.FRAMEWORKS.map(function (fw) {
      const act = state.activeFramework === fw.id ? "active" : "";
      return (
        '<button type="button" class="fw-btn ' + act + '" data-fw="' + fw.id + '">' +
          "<strong>" + esc(fw.name) + "</strong>" +
          "<span>" + esc(fw.questions) + " · " + esc(fw.assistantName) + "</span>" +
        "</button>"
      );
    }).join("");
    grid.querySelectorAll("[data-fw]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.activeFramework = b.getAttribute("data-fw");
        renderFrameworks();
      });
    });
    renderFrameworkForm();
  }

  function renderFrameworkForm() {
    const card = document.getElementById("frameworkFormCard");
    const fw = state.activeFramework;
    let fieldsHtml = "";

    if (fw === "swot") {
      fieldsHtml =
        '<div class="field full"><label>أكتر منتج بيجيب فلوس في محلك</label><input name="topProduct" value="' + esc(state.shop.product + " (140,000 جنيه في 56 يوم)") + '"></div>' +
        '<div class="field full"><label>نقطة قوة الزباين بيشكروا فيها</label><input name="strength" value="الزباين بيحبوا إن المقاسات كلها موجودة والخامة ثابتة"></div>' +
        '<div class="field full"><label>نقطة ضعف مضايقاك في المحل</label><input name="weakness" value="الزحمة قدام البروفة يوم الجمعة وبطء الكاشير"></div>' +
        '<div class="field full"><label>فرصة شايفها قدامك</label><input name="opportunity" value="طلبات جملة من مدارس وشركات المنطقة"></div>' +
        '<div class="field full"><label>أكبر تهديد أو منافس</label><input name="threat" value="محل جديد فتح في نفس الشارع بأسعار أقل"></div>';
    } else if (fw === "price_range") {
      fieldsHtml =
        '<div class="field full"><label>اسم المنتج</label><input name="product" value="الجاكيت الجديد"></div>' +
        '<div class="field"><label>تكلفة القطعة (ج)</label><input name="unitCost" type="number" value="420"></div>' +
        '<div class="field"><label>سعر رخيص أوي يشكك (ج)</label><input name="tooCheap" type="number" value="490"></div>' +
        '<div class="field"><label>سعر مناسب/صفقة (ج)</label><input name="bargain" type="number" value="620"></div>' +
        '<div class="field"><label>سعر غالي بس مقبول (ج)</label><input name="gettingExpensive" type="number" value="780"></div>' +
        '<div class="field full"><label>سعر غالي أوي والزبون هيمشي (ج)</label><input name="tooExpensive" type="number" value="950"></div>';
    } else if (fw === "decision_matrix") {
      fieldsHtml =
        '<div class="field full"><label>الاختيار الأول</label><input name="optA" value="توسيع المحل الحالي"></div>' +
        '<div class="field full"><label>الاختيار التاني</label><input name="optB" value="فتح فرع تاني"></div>' +
        '<div class="field full"><label>الاختيار التالت</label><input name="optC" value="إطلاق بيع أونلاين + واتساب"></div>' +
        '<div class="field"><label>ربح الاختيار 1 (من 10)</label><input name="aProfit" type="number" min="1" max="10" value="7"></div>' +
        '<div class="field"><label>مخاطرة الاختيار 1 (من 10)</label><input name="aRisk" type="number" min="1" max="10" value="3"></div>' +
        '<div class="field"><label>ربح الاختيار 2 (من 10)</label><input name="bProfit" type="number" min="1" max="10" value="9"></div>' +
        '<div class="field"><label>مخاطرة الاختيار 2 (من 10)</label><input name="bRisk" type="number" min="1" max="10" value="8"></div>';
    } else if (fw === "pareto") {
      fieldsHtml =
        '<div class="field full"><label>اكتب كل منتج ومبيعاته في سطر (مثال: منتج: المبلغ)</label><textarea name="productsText" rows="5">تيشيرت قطن: 140000\nبنطلون جينز: 62000\nقميص كتان: 28000\nشورت صيفي: 12000\nإكسسوارات: 8000</textarea></div>';
    } else if (fw === "premortem") {
      fieldsHtml =
        '<div class="field full"><label>إيه الخطة أو المشروع اللي ناوي عليه؟</label><input name="plan" value="فتح فرع تاني في شارع جانبي خلال 3 شهور"></div>' +
        '<div class="field full"><label>الميزانية المتاحة (جنيه)</label><input name="budget" type="number" value="150000"></div>' +
        '<div class="field full"><label>إيه أكتر حاجة خايف تحصل؟</label><input name="worstFear" value="الإيجار ياكل السيولة في أول 4 شهور"></div>';
    } else {
      fieldsHtml =
        '<div class="field full"><label>اسم المنتج</label><input name="product" value="' + esc(state.shop.product) + '"></div>' +
        '<div class="field"><label>مصاريف ثابتة/شهر (ج)</label><input name="fixedCostsMonthly" type="number" value="' + state.shop.fixedCostsMonthly + '"></div>' +
        '<div class="field"><label>سعر البيع (ج)</label><input name="currentPrice" type="number" value="' + state.shop.currentPrice + '"></div>' +
        '<div class="field full"><label>تكلفة القطعة (ج)</label><input name="unitCost" type="number" value="' + state.shop.unitCost + '"></div>';
    }

    card.innerHTML =
      '<form id="fwDynamicForm" class="form-grid">' +
        fieldsHtml +
        '<div class="field full"><button type="submit" class="btn-primary" style="width:100%;">طلّع الكارت المرتب</button></div>' +
      "</form>";

    document.getElementById("fwDynamicForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      executeFramework();
    });
    executeFramework();
  }

  async function executeFramework() {
    const form = document.getElementById("fwDynamicForm");
    const fd = new FormData(form);
    const payload = { frameworkId: state.activeFramework, shopName: state.shop.name, units56Days: state.shop.units56Days };
    fd.forEach(function (v, k) { payload[k] = v; });

    const data = await apiPost("/api/tamara/framework", payload, function () {
      return { ok: true, result: E.runFramework(state.activeFramework, payload) };
    });
    const r = data.result;
    const provId = "fw-prov-" + Date.now();

    const metricsHtml = r.metrics
      ? '<div class="metrics-grid">' + r.metrics.map(function (m) {
          return '<div class="metric-tile ' + (m.accent ? "accent" : "") + '"><span>' + esc(m.label) + "</span><strong>" + esc(m.value) + "</strong></div>";
        }).join("") + "</div>"
      : "";

    const sectionsHtml = (r.sections || []).map(function (sec) {
      const itemsHtml = sec.items.map(function (it) {
        const cls = it.source === "data" ? "tag-data" : it.source === "user" ? "tag-user" : "tag-estimate";
        return '<div style="padding:8px 10px; background:var(--bg); border-radius:10px; margin-bottom:6px; font-size:13.5px;">' +
          '<div style="margin-bottom:4px;">' + esc(it.text) + "</div>" +
          '<span class="tag ' + cls + '">' + esc(it.sourceLabel) + "</span>" +
        "</div>";
      }).join("");
      return '<div style="margin-top:12px;"><h4 style="font-size:14.5px; color:' + sec.color + '; margin-bottom:6px;">' + esc(sec.heading) + "</h4>" + itemsHtml + "</div>";
    }).join("");

    const sourcesHtml = (r.sources || []).map(function (s) { return "<li>" + esc(s.text) + "</li>"; }).join("");

    document.getElementById("frameworkResultMount").innerHTML =
      '<div class="card">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
          '<span class="tag tag-data">كارت · ' + esc(r.assistantName) + "</span>" +
          '<button type="button" class="link-btn" id="saveFwBtn">احفظ الكارت</button>' +
        "</div>" +
        '<h3 style="font-size:17px; margin-top:6px;">' + esc(r.title) + "</h3>" +
        '<p style="margin:4px 0 8px; font-size:13px; color:var(--ink-muted);">' + esc(r.subtitle) + "</p>" +
        metricsHtml +
        sectionsHtml +
        '<div class="verdict-box"><div class="eyebrow">الخلاصة العملية</div><p>' + esc(r.verdict) + '</p><div class="small">والقرار في الآخر ليك.</div></div>' +
        '<p style="margin:10px 0 0; font-size:12.5px; color:var(--ink-muted);"><strong>الافتراضات:</strong> ' + esc(r.assumptions) + "</p>" +
        '<div class="trust-badge ' + (r.confidence.level === "متوسطة" ? "medium" : "") + '">' + esc(r.confidence.label) + "</div>" +
        '<div style="margin-top:8px;"><button type="button" class="btn-outline" style="width:100%;" id="toggleFwProv">جبتي الكلام ده منين؟</button></div>' +
        '<div class="provenance-box" id="' + provId + '"><strong>مصادر الكارت:</strong><ul>' + sourcesHtml + "</ul></div>" +
      "</div>";

    document.getElementById("toggleFwProv").addEventListener("click", function () {
      document.getElementById(provId).classList.toggle("open");
    });
    document.getElementById("saveFwBtn").addEventListener("click", function () {
      pushSaved({ type: "كارت · " + r.assistantName, when: "دلوقتي", title: r.title, confidence: r.confidence.label, view: "frameworks" });
      document.getElementById("saveFwBtn").textContent = "اتحفظ ✓";
    });
  }

  function updateSimModeUI() {
    document.querySelectorAll("#simModeTabs .seg-tab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-mode") === state.simMode);
    });
    document.getElementById("simNewPriceWrap").style.display = state.simMode === "price_change" ? "flex" : "none";
    document.getElementById("simDiscountWrap").style.display = state.simMode === "discount" ? "flex" : "none";
    document.getElementById("simFixedWrap").style.display = state.simMode === "breakeven" ? "flex" : "none";
  }

  async function runSim() {
    const payload = {
      mode: state.simMode,
      shopName: state.shop.name,
      product: document.getElementById("simProduct").value || state.shop.product,
      currentPrice: Number(document.getElementById("simCurrentPrice").value),
      newPrice: Number(document.getElementById("simNewPrice").value),
      discountPct: Number(document.getElementById("simDiscountPct").value),
      fixedCostsMonthly: Number(document.getElementById("simFixedCosts").value),
      unitCost: Number(document.getElementById("simUnitCost").value),
      units56Days: Number(document.getElementById("simUnits56").value)
    };

    const data = await apiPost("/api/tamara/simulate", payload, function () {
      return { ok: true, result: E.runSimulation(payload) };
    });
    const r = data.result;
    state.lastSim = r;

    const rowsHtml = r.rows.map(function (row) {
      return '<tr class="' + (row.highlight ? "highlight" : "") + '"><td>' + esc(row.label) + "</td><td>" + esc(row.values[0]) + "</td><td>" + esc(row.values[1]) + "</td><td>" + esc(row.values[2]) + "</td></tr>";
    }).join("");

    const summaryHtml = r.inputsSummary.map(function (x) {
      return '<div class="metric-tile"><span>' + esc(x.label) + "</span><strong>" + esc(x.value) + "</strong></div>";
    }).join("");

    const sourcesHtml = r.sources.map(function (s) { return "<li>" + esc(s.text) + "</li>"; }).join("");
    const provId = "sim-prov-" + Date.now();

    document.getElementById("simResultMount").innerHTML =
      '<div class="card">' +
        '<h3 style="font-size:17px;">' + esc(r.title) + "</h3>" +
        '<p style="margin:4px 0 10px; font-size:13px; color:var(--ink-muted);">' + esc(r.subtitle) + "</p>" +
        '<div class="metrics-grid">' + summaryHtml + "</div>" +
        '<table class="sim-table"><thead><tr><th>البند</th><th>' + esc(r.columns[0]) + "</th><th>" + esc(r.columns[1]) + "</th><th>" + esc(r.columns[2]) + "</th></tr></thead><tbody>" + rowsHtml + "</tbody></table>" +
        '<p style="margin:8px 0 0; font-size:12px; color:var(--ink-muted);">' + esc(r.footnote) + "</p>" +
        '<div style="margin-top:10px; background:var(--bg); padding:10px 12px; border-radius:12px; font-size:12.5px;"><strong>الافتراضات اللي اتبنت عليها النتيجة:</strong> ' + esc(r.assumptions) + "</div>" +
        '<div class="verdict-box"><div class="eyebrow">رأيي في سطر</div><p>' + esc(r.verdict) + '</p><div class="small">والقرار في الآخر ليك.</div></div>' +
        '<div class="trust-badge">' + esc(r.confidence.label) + "</div>" +
        '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">' +
          '<button type="button" class="btn-secondary" id="saveSimBtn">احفظ المحاكاة</button>' +
          '<button type="button" class="btn-primary" id="goWaBtn">شكلها على واتساب</button>' +
        "</div>" +
        '<button type="button" class="btn-outline" style="width:100%; margin-top:8px;" id="toggleSimProv">جبت الأرقام دي منين؟</button>' +
        '<div class="provenance-box" id="' + provId + '"><strong>مصادر الحساب:</strong><ul>' + sourcesHtml + "</ul></div>" +
      "</div>";

    document.getElementById("toggleSimProv").addEventListener("click", function () {
      document.getElementById(provId).classList.toggle("open");
    });
    document.getElementById("saveSimBtn").addEventListener("click", function () {
      pushSaved({ type: "محاكاة · محلل الأرباح", when: "دلوقتي", title: r.title, confidence: r.confidence.label, view: "simulation" });
      document.getElementById("saveSimBtn").textContent = "اتحفظت ✓";
    });
    document.getElementById("goWaBtn").addEventListener("click", function () {
      switchView("whatsapp");
    });
  }

  function renderWhatsApp() {
    const sim = state.lastSim || E.runSimulation(Object.assign({}, state.shop, { mode: "price_change" }));
    const pack = E.buildWhatsAppPack(sim, state.shop.name);
    const mount = document.getElementById("waFrameMount");

    mount.innerHTML =
      '<div class="wa-header">' +
        '<div><strong style="display:block; font-size:15px;">تمارة · سباق</strong><span style="font-size:11.5px; color:#CBEAD9;">على واتساب ' + esc(pack.shopName) + ' · لصاحب المحل بس</span></div>' +
        '<span style="font-size:11px; background:rgba(255,255,255,0.16); padding:3px 9px; border-radius:999px;">قناة خاصة</span>' +
      "</div>" +
      '<div class="wa-body">' +
        '<div style="align-self:center; background:#FFFFFF; font-size:11px; padding:3px 10px; border-radius:8px; color:#54656F;">النهاردة</div>' +
        '<div class="wa-bubble out">' + esc(pack.userQuestion) + '<span class="wa-time">10:42 ✓✓</span></div>' +
        '<div class="wa-bubble in">' + esc(pack.ownerMessage) + '<span class="wa-time">10:42</span></div>' +
        '<div class="wa-bubble out">جبتي الكلام ده منين؟<span class="wa-time">10:43 ✓✓</span></div>' +
        '<div class="wa-bubble in">' + esc(pack.sourcesReply) + '<span class="wa-time">10:43</span></div>' +
      "</div>" +
      '<div class="wa-privacy">' + esc(pack.privacyNote) + "</div>";

    document.getElementById("copyWaBtn").onclick = function () {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(pack.ownerMessage).then(function () {
          document.getElementById("copyWaBtn").textContent = "اتنسخت ✓";
          setTimeout(function () { document.getElementById("copyWaBtn").textContent = "نسخ الرسالة"; }, 1800);
        });
      }
    };
  }

  function renderPricing() {
    const mount = document.getElementById("pricingServicesMount");
    mount.innerHTML = E.ASSISTANTS.map(function (a) {
      const checked = !state.cartBundle && state.cartIds.indexOf(a.id) !== -1;
      return (
        '<div class="service-select-row ' + (checked ? "selected" : "") + '" data-toggle-service="' + a.id + '">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<input type="checkbox" ' + (checked ? "checked" : "") + ' style="width:18px; height:18px; accent-color:var(--emerald); pointer-events:none;">' +
            '<div><strong style="display:block; font-size:14.5px;">' + esc(a.name) + '</strong><span style="font-size:12px; color:var(--ink-muted);">' + esc(a.role) + " · " + a.tools.length + " أدوات</span></div>" +
          "</div>" +
          '<div style="text-align:left; flex:none;"><strong style="color:var(--emerald-dark); font-size:15px;">' + E.fmt(a.priceEgp) + ' ج</strong><div style="font-size:11px; color:var(--ink-muted);">شهرياً</div></div>' +
        "</div>"
      );
    }).join("");

    mount.querySelectorAll("[data-toggle-service]").forEach(function (row) {
      row.addEventListener("click", function () {
        const id = row.getAttribute("data-toggle-service");
        state.cartBundle = false;
        const idx = state.cartIds.indexOf(id);
        if (idx === -1) state.cartIds.push(id);
        else state.cartIds.splice(idx, 1);
        renderPricing();
      });
    });

    const cart = E.calculateCart(state.cartIds, state.cartBundle);
    document.getElementById("cartSummaryLabel").textContent = cart.items.length
      ? (cart.label + (cart.discount > 0 ? " (وفّرت " + E.fmt(cart.discount) + " ج)" : ""))
      : "اختار خدمة واحدة على الأقل";
    document.getElementById("cartTotalLabel").textContent = E.fmt(cart.total) + " جنيه / شهر";
  }

  function openSingleServicePurchase(assistantId) {
    state.cartBundle = false;
    state.cartIds = [assistantId];
    switchView("pricing");
    openCheckoutModal();
  }

  function openCheckoutModal() {
    const cart = E.calculateCart(state.cartIds, state.cartBundle);
    if (!cart.items.length) {
      alert("اختار خدمة واحدة على الأقل الأول.");
      return;
    }
    const itemsHtml = cart.items.map(function (a) {
      return '<div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>' + esc(a.name) + "</span><strong>" + E.fmt(a.priceEgp) + " ج</strong></div>";
    }).join("");
    document.getElementById("checkoutSummaryBox").innerHTML =
      '<div style="font-weight:700; margin-bottom:6px;">' + esc(cart.label) + "</div>" +
      itemsHtml +
      (cart.discount > 0 ? '<div style="display:flex; justify-content:space-between; color:var(--emerald); font-size:12.5px;"><span>خصم الباقة</span><span>-' + E.fmt(cart.discount) + " ج</span></div>" : "") +
      '<div style="display:flex; justify-content:space-between; border-top:1px solid var(--border); padding-top:6px; margin-top:6px; font-size:15px;"><strong>الإجمالي الشهري عند التفعيل</strong><strong style="color:var(--emerald);">' + E.fmt(cart.total) + " جنيه</strong></div>";

    document.getElementById("coShop").value = state.shop.name;
    document.getElementById("checkoutFormWrap").style.display = "block";
    document.getElementById("checkoutSuccessBox").style.display = "none";
    document.getElementById("checkoutModal").classList.add("open");
  }

  function openShopModal() {
    document.getElementById("shopNameIn").value = state.shop.name;
    document.getElementById("shopIndustryIn").value = state.shop.industry;
    document.getElementById("shopProductIn").value = state.shop.product;
    document.getElementById("shopPriceIn").value = state.shop.currentPrice;
    document.getElementById("shopCostIn").value = state.shop.unitCost;
    document.getElementById("shopUnitsIn").value = state.shop.units56Days;
    document.getElementById("shopFixedIn").value = state.shop.fixedCostsMonthly;
    document.getElementById("shopModal").classList.add("open");
  }

  // Event wiring
  document.querySelectorAll("[data-view]").forEach(function (btn) {
    btn.addEventListener("click", function () { switchView(btn.getAttribute("data-view")); });
  });
  document.querySelectorAll("[data-go]").forEach(function (btn) {
    btn.addEventListener("click", function () { switchView(btn.getAttribute("data-go")); });
  });
  document.querySelectorAll("[data-close]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.getElementById(btn.getAttribute("data-close")).classList.remove("open");
    });
  });

  ["openShopModalTop", "openShopModalSide", "openShopModalMobile"].forEach(function (id) {
    document.getElementById(id).addEventListener("click", openShopModal);
  });

  document.getElementById("shopForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    state.shop = {
      name: document.getElementById("shopNameIn").value.trim() || "محلي",
      industry: document.getElementById("shopIndustryIn").value.trim() || "نشاط تجاري",
      isDemo: false,
      product: document.getElementById("shopProductIn").value.trim() || "المنتج الأساسي",
      currentPrice: Number(document.getElementById("shopPriceIn").value) || 250,
      newPrice: Math.round((Number(document.getElementById("shopPriceIn").value) || 250) * 1.1),
      unitCost: Number(document.getElementById("shopCostIn").value) || 150,
      units56Days: Number(document.getElementById("shopUnitsIn").value) || 400,
      fixedCostsMonthly: Number(document.getElementById("shopFixedIn").value) || 30000
    };
    saveShop();
    syncShopUI();
    runSim();
    document.getElementById("shopModal").classList.remove("open");
  });

  document.getElementById("resetDemoBtn").addEventListener("click", function () {
    state.shop = Object.assign({}, E.DEFAULT_SHOP);
    saveShop();
    syncShopUI();
    runSim();
    document.getElementById("shopModal").classList.remove("open");
  });

  document.getElementById("askForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    runAsk();
  });

  document.querySelectorAll(".starter-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      const q = chip.getAttribute("data-q");
      document.getElementById("askInput").value = q;
      runAsk(q, "");
    });
  });

  document.querySelectorAll("#simModeTabs .seg-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.simMode = tab.getAttribute("data-mode");
      updateSimModeUI();
      runSim();
    });
  });

  document.getElementById("simForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    runSim();
  });

  document.getElementById("buyBundleBtn").addEventListener("click", function () {
    state.cartBundle = true;
    renderPricing();
    openCheckoutModal();
  });

  document.getElementById("openCheckoutBtn").addEventListener("click", openCheckoutModal);

  document.getElementById("checkoutForm").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    const payload = {
      selectedIds: state.cartIds,
      isBundle: state.cartBundle,
      customerName: document.getElementById("coName").value.trim(),
      shopName: document.getElementById("coShop").value.trim(),
      whatsapp: document.getElementById("coWa").value.trim(),
      paymentMethod: document.getElementById("coMethod").value
    };
    const data = await apiPost("/api/checkout", payload, function () {
      const cart = E.calculateCart(payload.selectedIds, payload.isBundle);
      return {
        ok: true,
        order: {
          orderId: "SBQ-" + Math.random().toString(16).slice(2, 8).toUpperCase(),
          quotedMonthlyEgp: cart.total,
          chargedEgp: 0,
          label: cart.label,
          note: "حجز تجريبي بدون أي خصم فعلي — فريق سباق هيتواصل معاك على واتساب لتفعيل الخدمة."
        }
      };
    });

    const o = data.order;
    document.getElementById("checkoutFormWrap").style.display = "none";
    const box = document.getElementById("checkoutSuccessBox");
    box.style.display = "block";
    box.innerHTML =
      '<div style="background:var(--emerald-soft); border:1px solid #B5DEC9; border-radius:14px; padding:14px; text-align:center;">' +
        '<div style="font-size:26px; margin-bottom:4px;">✓</div>' +
        '<h4 style="color:var(--emerald-dark); margin-bottom:4px;">تم تسجيل طلبك التجريبي بنجاح!</h4>' +
        '<div style="font-size:13px; margin-bottom:8px;">رقم الطلب: <strong>' + esc(o.orderId) + "</strong></div>" +
        '<div style="font-size:13px; color:var(--ink);">' + esc(o.label) + " — <strong>" + E.fmt(o.quotedMonthlyEgp) + " جنيه/شهر</strong></div>" +
        '<div style="font-size:12px; color:var(--ink-muted); margin-top:6px;">' + esc(o.note) + "</div>" +
      "</div>";
  });

  // Support URL hash deep-linking (#view=assistants, #demo=ask)
  function applyHash() {
    const h = (location.hash || "").replace(/^#/, "");
    const params = new URLSearchParams(h);
    const v = params.get("view");
    if (v && document.getElementById("view-" + v)) switchView(v);
    if (params.get("demo") === "ask") {
      document.getElementById("askInput").value = "لو عملت خصم 20% لمدة أسبوع، هكسب ولا هخسر؟";
      runAsk("لو عملت خصم 20% لمدة أسبوع، هكسب ولا هخسر؟", "abu-elhesba");
    }
  }

  // Initial boot
  syncShopUI();
  renderComposerPills();
  renderSavedHistory();
  renderAssistants();
  renderFrameworks();
  updateSimModeUI();
  runSim();
  renderPricing();
  applyHash();
})();
