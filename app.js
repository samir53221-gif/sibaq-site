/* SIBAQ x Tamara Interactive Frontend
 * Everything is calculated on this device by tamara-engine.js.
 * No shop data leaves the browser (no network calls at all).
 */
(function () {
  "use strict";
  const E = window.TamaraEngine;
  const STORAGE_SHOP = "sibaq_shop_v2";
  const STORAGE_SAVED = "sibaq_saved_v3";
  const STORAGE_PARETO = "sibaq_pareto_v1";

  // Nour example answers: filled into the forms from here only (3-ي, 3-ك).
  const DEMO_ANSWERS = {
    swot: {
      strength: "الزباين بيحبوا إن المقاسات كلها موجودة والخامة ثابتة",
      weakness: "الزحمة قدام البروفة يوم الجمعة وبطء الكاشير",
      opportunity: "طلبات جملة من مدارس وشركات المنطقة",
      threat: "محل جديد فتح في نفس الشارع بأسعار أقل"
    },
    price_range: { product: "الجاكيت الجديد", a: "490", b: "620", c2: "780", d: "950" },
    decision_matrix: {
      opt1: "فتح فرع تاني", opt2: "توسيع المحل الحالي",
      crit1: "التكلفة", crit2: "العائد",
      w1: "5", w2: "3",
      s11: "2", s12: "5", s21: "4", s22: "3"
    },
    pareto: { productsText: E.NOUR_PARETO_LINES.join("\n") },
    premortem: { plan: "فتح فرع تاني في شارع جانبي خلال 3 شهور", reason1: "الإيجار ياكل السيولة في أول 4 شهور" }
  };

  const SIM_FIELDS = {
    product: "simProduct",
    currentPrice: "simCurrentPrice",
    newPrice: "simNewPrice",
    offerType: "simOfferType",
    days: "simDays",
    discountPct: "simDiscountPct",
    k: "simK",
    fixedCostsMonthly: "simFixedCosts",
    unitCost: "simUnitCost",
    units56Days: "simUnits56"
  };

  // ------------------------------------------------------------ storage

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage off: keep working without saving */ }
  }
  function storageRemove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function demoShop() {
    return Object.assign({}, E.DEFAULT_SHOP);
  }

  function loadShop() {
    try {
      const raw = storageGet(STORAGE_SHOP);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && !o.isDemo) {
          const v = E.validateShop(o);
          if (v.ok) return v.shop;
        }
      }
    } catch (e) { /* old or broken data: open on the Nour example */ }
    return demoShop();
  }

  function saveShop() {
    storageSet(STORAGE_SHOP, JSON.stringify(state.shop));
  }

  function loadParetoLines() {
    try {
      const raw = storageGet(STORAGE_PARETO);
      const arr = raw ? JSON.parse(raw) : null;
      if (Array.isArray(arr) && arr.length) return arr.map(String);
    } catch (e) { /* ignore */ }
    return null;
  }

  function clearParetoLines() {
    state.paretoLines = null;
    storageRemove(STORAGE_PARETO);
  }

  function nowLabel() {
    try {
      return new Date().toLocaleString("ar-EG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    } catch (e) {
      return "دلوقتي";
    }
  }

  function seedSaved() {
    const nour = E.DEFAULT_SHOP;
    const sim = E.runSimulation({
      mode: "price_change",
      product: nour.product,
      currentPrice: nour.currentPrice,
      newPrice: nour.newPrice,
      unitCost: nour.unitCost,
      units56Days: nour.units56Days,
      savedShop: nour
    });
    const swot = E.runFramework("swot", Object.assign({ savedShop: nour }, DEMO_ANSWERS.swot));
    return [
      { kind: "sim", view: "simulation", title: "مثال نور: " + sim.title, when: "مثال", label: sim.confidence ? sim.confidence.label : "", result: sim },
      { kind: "framework", view: "frameworks", title: "مثال نور: " + swot.title, when: "مثال", label: swot.confidence ? swot.confidence.label : "", result: swot }
    ];
  }

  function loadSaved() {
    try {
      const raw = storageGet(STORAGE_SAVED);
      const arr = raw ? JSON.parse(raw) : null;
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (e) { /* ignore */ }
    const seeds = seedSaved();
    storageSet(STORAGE_SAVED, JSON.stringify(seeds));
    return seeds;
  }

  const state = {
    view: "home",
    shop: loadShop(),
    selectedAssistantId: "", // empty = Tamara auto-routes
    simMode: "price_change",
    lastSim: null, // last successful simulation done in this session
    activeFramework: "swot",
    fwPrefill: null,
    paretoLines: loadParetoLines(),
    saved: loadSaved()
  };

  function pushSaved(entry) {
    state.saved.unshift(entry);
    if (state.saved.length > 8) state.saved.pop();
    storageSet(STORAGE_SAVED, JSON.stringify(state.saved));
    renderSavedHistory();
  }

  // ------------------------------------------------------------ helpers

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function readNumText(text) {
    const t = String(text == null ? "" : text).trim();
    return t ? Number(E.normalizeText(t)) : null;
  }

  function cell(v) {
    return v === null || v === undefined ? "—" : E.fmt(v);
  }

  function tagClass(tag) {
    if (tag === "من بيانات محلك") return "tag-data";
    if (tag === "من كلامك") return "tag-user";
    return "tag-estimate";
  }

  function badgeHtml(conf) {
    if (!conf) return "";
    const weak = conf.weakLines && conf.weakLines.length
      ? '<div class="weak-lines">' + conf.weakLines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "</div>"
      : "";
    const cls = conf.level === "متوسطة" ? "medium" : conf.level === "ضعيفة" ? "weak" : "";
    return weak + '<div class="trust-badge ' + cls + '">' + esc(conf.label) + "</div>";
  }

  function sourcesHtml(sources) {
    return (sources || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
  }

  function errorCard(message) {
    return '<div class="card"><p class="form-error" style="font-size:14px;">' + esc(message) + "</p></div>";
  }

  function verdictBox(eyebrow, verdict) {
    const tail = verdict.indexOf("القرار في الآخر ليك") === -1 ? '<div class="small">والقرار في الآخر ليك.</div>' : "";
    return '<div class="verdict-box"><div class="eyebrow">' + esc(eyebrow) + "</div><p>" + esc(verdict) + "</p>" + tail + "</div>";
  }

  function itemsHtml(items) {
    return (items || []).map(function (it) {
      return '<div style="padding:8px 10px; background:var(--bg); border-radius:10px; margin-bottom:6px; font-size:13.5px;">' +
        '<div style="margin-bottom:4px;">' + esc(it.text) + "</div>" +
        '<span class="tag ' + tagClass(it.tag) + '">' + esc(it.tag) + "</span>" +
      "</div>";
    }).join("");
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function syncShopUI() {
    document.getElementById("headerShopName").textContent = state.shop.name;
    document.getElementById("sidebarShopName").textContent = state.shop.name;
    const barText = document.getElementById("demoBarText");
    const industry = state.shop.industry ? " (" + state.shop.industry + ")" : "";
    if (state.shop.isDemo) {
      barText.textContent = "مثال توضيحي: «" + state.shop.name + "»" + industry + " — والأرقام وهمية للتجربة";
    } else {
      barText.textContent = "شغال دلوقتي بأرقام محلك الحقيقية: «" + state.shop.name + "»" + industry;
    }
    setSimDefaults();
  }

  // ------------------------------------------------------------ simulator

  function setSimDefaults() {
    const s = state.shop;
    document.getElementById("simProduct").value = s.product;
    document.getElementById("simCurrentPrice").value = s.currentPrice;
    document.getElementById("simNewPrice").value = s.isDemo ? E.DEFAULT_SHOP.newPrice : "";
    document.getElementById("simUnitCost").value = s.unitCost;
    document.getElementById("simUnits56").value = s.units56Days;
    document.getElementById("simFixedCosts").value = s.fixedCostsMonthly;
    document.getElementById("simOfferType").value = "percent";
    document.getElementById("simDays").value = 7;
    document.getElementById("simDiscountPct").value = 20;
    document.getElementById("simK").value = 50;
  }

  function updateSimModeUI() {
    document.querySelectorAll("#simModeTabs .seg-tab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-mode") === state.simMode);
    });
    const discount = state.simMode === "discount";
    const second = document.getElementById("simOfferType").value === "second";
    const show = function (id, on) { document.getElementById(id).style.display = on ? "flex" : "none"; };
    show("simNewPriceWrap", state.simMode === "price_change");
    show("simOfferTypeWrap", discount);
    show("simDaysWrap", discount);
    show("simDiscountWrap", discount && !second);
    show("simKWrap", discount && second);
    show("simFixedWrap", state.simMode === "breakeven");
  }

  function clearSimResult() {
    document.getElementById("simResultMount").innerHTML = "";
  }

  function runSim(userInitiated) {
    const val = function (id) { return document.getElementById(id).value; };
    const payload = {
      mode: state.simMode,
      product: val("simProduct").trim(),
      currentPrice: readNumText(val("simCurrentPrice")),
      newPrice: readNumText(val("simNewPrice")),
      offerType: val("simOfferType"),
      days: readNumText(val("simDays")),
      discountPct: readNumText(val("simDiscountPct")),
      k: readNumText(val("simK")),
      fixedCostsMonthly: readNumText(val("simFixedCosts")),
      unitCost: readNumText(val("simUnitCost")),
      units56Days: readNumText(val("simUnits56")),
      savedShop: state.shop
    };
    const r = E.runSimulation(payload);
    if (r.ok && userInitiated) state.lastSim = r;
    renderSimResult(r);
  }

  function autoRunSim() {
    if (state.shop.isDemo) runSim(false);
    else clearSimResult();
  }

  function renderSimResult(r) {
    const mount = document.getElementById("simResultMount");
    if (!r.ok) {
      mount.innerHTML = errorCard(r.error);
      return;
    }
    const provId = "sim-prov-" + Date.now();
    const summaryHtml = (r.inputsSummary || []).map(function (x) {
      return '<div class="metric-tile"><span>' + esc(x.label) + "</span><strong>" + esc(x.value) + "</strong></div>";
    }).join("");
    let body = "";
    if (r.rows) {
      const head = "<th>البند</th>" + r.columns.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("");
      const rowsHtml = r.rows.map(function (row) {
        return '<tr class="' + (row.highlight ? "highlight" : "") + '"><td>' + esc(row.label) + "</td>" +
          row.values.map(function (v) { return "<td>" + esc(cell(v)) + "</td>"; }).join("") + "</tr>";
      }).join("");
      body = '<table class="sim-table"><thead><tr>' + head + "</tr></thead><tbody>" + rowsHtml + "</tbody></table>";
    } else if (r.items && r.items.length) {
      body = itemsHtml(r.items);
    }
    const hasSources = r.sources && r.sources.length;

    mount.innerHTML =
      '<div class="card">' +
        '<h3 style="font-size:17px;">' + esc(r.title) + "</h3>" +
        '<p style="margin:4px 0 10px; font-size:13px; color:var(--ink-muted);">' + esc(r.subtitle) + "</p>" +
        (summaryHtml ? '<div class="metrics-grid">' + summaryHtml + "</div>" : "") +
        body +
        (r.footnote ? '<p style="margin:8px 0 0; font-size:12px; color:var(--ink-muted);">' + esc(r.footnote) + "</p>" : "") +
        (r.note ? '<p style="margin:8px 0 0; font-size:12.5px;">' + esc(r.note) + "</p>" : "") +
        (r.assumptions ? '<div style="margin-top:10px; background:var(--bg); padding:10px 12px; border-radius:12px; font-size:12.5px;"><strong>الافتراضات اللي اتبنت عليها النتيجة:</strong> ' + esc(r.assumptions) + "</div>" : "") +
        verdictBox("رأيي في سطر", r.verdict) +
        badgeHtml(r.confidence) +
        '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">' +
          '<button type="button" class="btn-secondary" id="saveSimBtn">احفظ المحاكاة</button>' +
          '<button type="button" class="btn-primary" id="goWaBtn">شكلها على واتساب</button>' +
        "</div>" +
        (hasSources
          ? '<button type="button" class="btn-outline" style="width:100%; margin-top:8px;" id="toggleSimProv">جبتي الكلام ده منين؟</button>' +
            '<div class="provenance-box" id="' + provId + '"><strong>مصادر الحساب:</strong><ul>' + sourcesHtml(r.sources) + "</ul></div>"
          : "") +
      "</div>";

    if (hasSources) {
      document.getElementById("toggleSimProv").addEventListener("click", function () {
        document.getElementById(provId).classList.toggle("open");
      });
    }
    document.getElementById("saveSimBtn").addEventListener("click", function () {
      pushSaved({ kind: "sim", view: "simulation", title: r.title, when: nowLabel(), label: r.confidence ? r.confidence.label : "", result: r });
      document.getElementById("saveSimBtn").textContent = "اتحفظت ✓";
    });
    document.getElementById("goWaBtn").addEventListener("click", function () {
      switchView("whatsapp");
    });
  }

  // Opens the simulator; ctaPrefill values go over the start values, only in the fields it has (3-ي).
  function openSimulation(prefill) {
    if (prefill) {
      setSimDefaults();
      if (prefill.mode) state.simMode = prefill.mode;
      Object.keys(SIM_FIELDS).forEach(function (key) {
        if (Object.prototype.hasOwnProperty.call(prefill, key)) {
          const v = prefill[key];
          document.getElementById(SIM_FIELDS[key]).value = v === null || v === undefined ? "" : v;
        }
      });
      clearSimResult();
    }
    updateSimModeUI();
    switchView("simulation");
  }

  // ------------------------------------------------------------ home / ask

  function renderComposerPills() {
    const mount = document.getElementById("composerPills");
    if (!mount) return; // demo «اسأل تمارة» box removed (lead-magnet change)
    let html = '<button type="button" class="pill ' + (!state.selectedAssistantId ? "active" : "") + '" data-pick="">تمارة تختار تلقائي</button>';
    E.ASSISTANTS.forEach(function (a) {
      const act = state.selectedAssistantId === a.id ? "active" : "";
      html += '<button type="button" class="pill ' + act + '" data-pick="' + esc(a.id) + '">' + esc(a.name) + "</button>";
    });
    mount.innerHTML = html;
    mount.querySelectorAll("[data-pick]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.selectedAssistantId = b.getAttribute("data-pick");
        renderComposerPills();
      });
    });
  }

  function runAsk(questionText, preferredId) {
    const q = String(questionText != null ? questionText : document.getElementById("askInput").value || "").trim();
    const mount = document.getElementById("homeAnswerMount");
    const r = E.answerQuestion(q, state.shop, preferredId || state.selectedAssistantId || "", state.paretoLines);
    if (r.simulation && r.simulation.ok) state.lastSim = r.simulation;

    const provId = "prov-" + Date.now();
    const bulletsHtml = (r.bullets || []).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
    const hasSources = r.sources && r.sources.length;
    const actions = (r.ctaLabel ? '<button type="button" class="btn-primary" style="flex:1;" id="answerGoCta">' + esc(r.ctaLabel) + "</button>" : "") +
      (hasSources ? '<button type="button" class="btn-outline" data-toggle-prov="' + provId + '">جبتي الكلام ده منين؟</button>' : "");

    mount.innerHTML =
      '<div class="card answer-card">' +
        '<div class="answer-head">' +
          '<span class="agent-disc" style="background:' + r.assistant.tint + "; color:" + r.assistant.color + ';">' + (r.assistant.icon ? r.assistant.icon.replace(/__S__/g, "17") : esc(r.assistant.name.charAt(0))) + "</span>" +
          '<div><strong style="display:block; font-size:14.5px;">' + esc(r.assistant.name) + (r.assistant.id === "tamara" ? "" : " · تمارة") + '</strong><span style="font-size:12px; color:var(--ink-muted);">' + esc(r.assistant.role) + "</span></div>" +
        "</div>" +
        (r.routeNote ? '<p class="route-note">' + esc(r.routeNote) + "</p>" : "") +
        '<div class="answer-summary">' + esc(r.summary) + "</div>" +
        (bulletsHtml ? '<ul class="answer-bullets">' + bulletsHtml + "</ul>" : "") +
        badgeHtml(r.confidence) +
        (actions ? '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">' + actions + "</div>" : "") +
        (hasSources ? '<div class="provenance-box" id="' + provId + '"><strong>مصادر النتيجة:</strong><ul>' + sourcesHtml(r.sources) + "</ul></div>" : "") +
      "</div>";

    if (hasSources) {
      mount.querySelector("[data-toggle-prov]").addEventListener("click", function () {
        document.getElementById(provId).classList.toggle("open");
      });
    }
    if (r.ctaLabel) {
      document.getElementById("answerGoCta").addEventListener("click", function () {
        if (r.ctaView === "frameworks") openFramework(r.ctaFramework, r.ctaPrefill);
        else openSimulation(r.ctaPrefill);
      });
    }
  }

  // ------------------------------------------------------------ saved items

  function savedTypeLabel(item) {
    if (item.kind === "sim") return "محاكاة · محلل الأرباح";
    return "كارت · " + ((item.result && item.result.assistantName) || "");
  }

  function renderSavedHistory() {
    const mount = document.getElementById("savedHistoryMount");
    document.getElementById("savedCountLabel").textContent = state.saved.length + " محفوظات";
    mount.innerHTML = state.saved.map(function (item, idx) {
      return (
        '<div class="saved-item" role="button" tabindex="0" style="cursor:pointer;" data-saved="' + idx + '">' +
          '<div class="saved-meta"><span>' + esc(savedTypeLabel(item)) + "</span><span>" + esc(item.when) + "</span></div>" +
          '<strong style="font-size:14px;">' + esc(item.title) + "</strong>" +
          (item.label ? '<span style="font-size:12px; color:var(--emerald-dark);">' + esc(item.label) + "</span>" : "") +
        "</div>"
      );
    }).join("");
    mount.querySelectorAll("[data-saved]").forEach(function (el) {
      const open = function () { openSaved(state.saved[Number(el.getAttribute("data-saved"))]); };
      el.addEventListener("click", open);
      el.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); }
      });
    });
  }

  // Shows the saved result as it is, with no recalculation (3-ن).
  function openSaved(item) {
    if (!item || !item.result) return;
    if (item.kind === "sim") {
      state.simMode = item.result.mode || "price_change";
      updateSimModeUI();
      switchView("simulation");
      renderSimResult(item.result);
      return;
    }
    state.activeFramework = item.result.frameworkId || "swot";
    state.fwPrefill = null;
    switchView("frameworks");
    renderFrameworks({ noAuto: true });
    renderFrameworkResult(item.result);
  }

  // ------------------------------------------------------------ assistants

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
          "</div>" +
          '<p style="margin:0; font-size:13.5px; color:var(--ink);">' + esc(a.tagline) + "</p>" +
          '<p class="agent-belief" style="border-right-color:' + a.color + ';">' + esc(a.belief) + "</p>" +
          '<div style="font-size:12px; color:var(--ink-muted);">مثال سؤال: «' + esc(a.sampleQuestion) + "»</div>" +
          '<button type="button" class="tools-toggle" data-tools="' + esc(a.id) + '"><span>الأدوات (' + a.tools.length + ')</span><span>▾</span></button>' +
          '<div class="tools-list" id="tools-' + esc(a.id) + '">' + toolsHtml + "</div>" +
          '<div class="agent-actions">' +
            '<button type="button" class="btn-secondary" style="grid-column:1 / -1;" data-try-agent="' + esc(a.id) + '">جرّب المساعد</button>' +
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
        const askInput = document.getElementById("askInput");
        if (askInput) askInput.value = a.sampleQuestion;
        switchView("home");
        runAsk(a.sampleQuestion, a.id);
      });
    });
  }

  // ------------------------------------------------------------ frameworks

  function openFramework(id, prefill) {
    state.activeFramework = id || state.activeFramework;
    state.fwPrefill = prefill || null;
    switchView("frameworks");
    renderFrameworks();
  }

  function frameworkStartValues(fw) {
    const s = state.shop;
    if (fw === "breakeven") {
      return { product: s.product, currentPrice: s.currentPrice, fixedCostsMonthly: s.fixedCostsMonthly, unitCost: s.unitCost };
    }
    if (s.isDemo) return Object.assign({}, DEMO_ANSWERS[fw] || {});
    if (fw === "price_range") return { product: s.product };
    if (fw === "pareto" && state.paretoLines) return { productsText: state.paretoLines.join("\n") };
    return {};
  }

  function renderFrameworks(opts) {
    const grid = document.getElementById("frameworksGrid");
    grid.innerHTML = E.FRAMEWORKS.map(function (fw) {
      const act = state.activeFramework === fw.id ? "active" : "";
      return (
        '<button type="button" class="fw-btn ' + act + '" data-fw="' + esc(fw.id) + '">' +
          "<strong>" + esc(fw.name) + "</strong>" +
          "<span>" + esc(fw.questions) + " · " + esc(fw.assistantName) + "</span>" +
        "</button>"
      );
    }).join("");
    grid.querySelectorAll("[data-fw]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.activeFramework = b.getAttribute("data-fw");
        state.fwPrefill = null;
        renderFrameworks();
      });
    });
    renderFrameworkForm(opts || {});
  }

  function renderFrameworkForm(opts) {
    const card = document.getElementById("frameworkFormCard");
    const fw = state.activeFramework;
    const fields = E.FRAMEWORK_FIELDS[fw];
    let values;
    let autoRun;
    if (state.fwPrefill) {
      values = state.fwPrefill; // only the prefill values, everything else empty, no card on its own
      state.fwPrefill = null;
      autoRun = false;
    } else {
      values = frameworkStartValues(fw);
      autoRun = state.shop.isDemo && !opts.noAuto;
    }

    const fieldsHtml = fields.map(function (f) {
      const v = values[f.name] === null || values[f.name] === undefined ? "" : values[f.name];
      const before = f.before ? '<p class="field full" style="margin:4px 0 0; font-size:12.5px; color:var(--ink-muted);">' + esc(f.before) + "</p>" : "";
      const id = "fw-" + f.name;
      let input;
      if (f.textarea) {
        input = '<textarea id="' + id + '" name="' + f.name + '" rows="5">' + esc(v) + "</textarea>";
      } else {
        input = '<input id="' + id + '" name="' + f.name + '" type="text"' + (f.numeric ? ' inputmode="decimal"' : "") + ' value="' + esc(v) + '">';
      }
      return before + '<div class="field' + (f.half ? "" : " full") + '"><label for="' + id + '">' + esc(f.label) + "</label>" + input + "</div>";
    }).join("");

    card.innerHTML =
      '<form id="fwDynamicForm" class="form-grid" novalidate>' +
        fieldsHtml +
        '<div class="field full"><button type="submit" class="btn-primary" style="width:100%;">طلّع الكارت المرتب</button></div>' +
      "</form>";

    document.getElementById("fwDynamicForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      executeFramework(true);
    });
    document.getElementById("frameworkResultMount").innerHTML = "";
    if (autoRun) executeFramework(false);
  }

  function executeFramework(pressed) {
    const fw = state.activeFramework;
    const form = document.getElementById("fwDynamicForm");
    const payload = { savedShop: state.shop };
    E.FRAMEWORK_FIELDS[fw].forEach(function (f) {
      const text = form.elements[f.name].value;
      payload[f.name] = f.numeric ? readNumText(text) : text;
    });
    if (fw === "breakeven") {
      // sales go to the engine only when the product is the shop's own product (3-ط)
      payload.units56Days = E.sameProduct(payload.product, state.shop.product) ? state.shop.units56Days : null;
    }
    const r = E.runFramework(fw, payload);
    if (fw === "pareto" && r.ok && pressed && !state.shop.isDemo) {
      state.paretoLines = r.lines;
      storageSet(STORAGE_PARETO, JSON.stringify(r.lines));
    }
    renderFrameworkResult(r);
  }

  function renderFrameworkResult(r) {
    const mount = document.getElementById("frameworkResultMount");
    if (!r.ok) {
      mount.innerHTML = errorCard(r.error);
      return;
    }
    const provId = "fw-prov-" + Date.now();
    const sectionsHtml = (r.sections || []).map(function (sec) {
      return '<div style="margin-top:12px;"><h4 style="font-size:14.5px; color:' + sec.color + '; margin-bottom:6px;">' + esc(sec.heading) + "</h4>" + itemsHtml(sec.items) + "</div>";
    }).join("");
    const hasSources = r.sources && r.sources.length;

    mount.innerHTML =
      '<div class="card">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
          '<span class="tag tag-data">كارت · ' + esc(r.assistantName) + "</span>" +
          '<button type="button" class="link-btn" id="saveFwBtn">احفظ الكارت</button>' +
        "</div>" +
        '<h3 style="font-size:17px; margin-top:6px;">' + esc(r.title) + "</h3>" +
        '<p style="margin:4px 0 8px; font-size:13px; color:var(--ink-muted);">' + esc(r.subtitle) + "</p>" +
        sectionsHtml +
        verdictBox("الخلاصة", r.verdict) +
        (r.note ? '<p style="margin:10px 0 0; font-size:12.5px; color:var(--ink-muted);">' + esc(r.note) + "</p>" : "") +
        (r.assumptions ? '<p style="margin:10px 0 0; font-size:12.5px; color:var(--ink-muted);"><strong>الافتراضات:</strong> ' + esc(r.assumptions) + "</p>" : "") +
        badgeHtml(r.confidence) +
        (hasSources
          ? '<div style="margin-top:8px;"><button type="button" class="btn-outline" style="width:100%;" id="toggleFwProv">جبتي الكلام ده منين؟</button></div>' +
            '<div class="provenance-box" id="' + provId + '"><strong>مصادر الكارت:</strong><ul>' + sourcesHtml(r.sources) + "</ul></div>"
          : "") +
      "</div>";

    if (hasSources) {
      document.getElementById("toggleFwProv").addEventListener("click", function () {
        document.getElementById(provId).classList.toggle("open");
      });
    }
    document.getElementById("saveFwBtn").addEventListener("click", function () {
      pushSaved({ kind: "framework", view: "frameworks", title: r.title, when: nowLabel(), label: r.confidence ? r.confidence.label : "", result: r });
      document.getElementById("saveFwBtn").textContent = "اتحفظ ✓";
    });
  }

  // ------------------------------------------------------------ WhatsApp

  function renderWhatsApp() {
    const pack = E.buildWhatsAppPack(state.lastSim, state.shop.name);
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

  // ------------------------------------------------------------ shop form

  function openShopModal() {
    document.getElementById("shopNameIn").value = state.shop.name;
    document.getElementById("shopIndustryIn").value = state.shop.industry || "";
    document.getElementById("shopProductIn").value = state.shop.product;
    document.getElementById("shopPriceIn").value = state.shop.currentPrice;
    document.getElementById("shopCostIn").value = state.shop.unitCost;
    document.getElementById("shopUnitsIn").value = state.shop.units56Days;
    document.getElementById("shopFixedIn").value = state.shop.fixedCostsMonthly;
    document.getElementById("shopFormError").textContent = "";
    document.getElementById("shopModal").classList.add("open");
  }

  function afterShopChange() {
    state.lastSim = null;
    saveShop();
    syncShopUI();
    updateSimModeUI();
    autoRunSim();
    renderFrameworks();
    document.getElementById("shopFormError").textContent = "";
    document.getElementById("shopModal").classList.remove("open");
  }

  // ------------------------------------------------------------ wiring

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
    const val = function (id) { return document.getElementById(id).value; };
    const v = E.validateShop({
      name: val("shopNameIn"),
      industry: val("shopIndustryIn"),
      product: val("shopProductIn"),
      currentPrice: readNumText(val("shopPriceIn")),
      unitCost: readNumText(val("shopCostIn")),
      units56Days: readNumText(val("shopUnitsIn")),
      fixedCostsMonthly: readNumText(val("shopFixedIn"))
    });
    if (!v.ok) {
      document.getElementById("shopFormError").textContent = v.error;
      return;
    }
    const sameName = E.normalizeText(String(state.shop.name || "").trim()) === E.normalizeText(v.shop.name);
    if (!sameName) clearParetoLines();
    state.shop = v.shop;
    afterShopChange();
  });

  document.getElementById("resetDemoBtn").addEventListener("click", function () {
    clearParetoLines();
    state.shop = demoShop();
    afterShopChange();
  });

  const askForm = document.getElementById("askForm");
  if (askForm) askForm.addEventListener("submit", function (ev) {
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
      if (state.shop.isDemo) runSim(true);
      else clearSimResult();
    });
  });

  document.getElementById("simOfferType").addEventListener("change", updateSimModeUI);

  document.getElementById("simForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    runSim(true);
  });

  // Support URL hash deep-linking (#view=assistants, #demo=ask)
  function applyHash() {
    const h = (location.hash || "").replace(/^#/, "");
    const params = new URLSearchParams(h);
    const v = params.get("view");
    if (v && document.getElementById("view-" + v)) switchView(v);
    if (params.get("demo") === "ask" && document.getElementById("askInput")) {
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
  autoRunSim();
  applyHash();
})();
