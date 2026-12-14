// ShOpKU clickable prototype: hash router + views. No backend; state lives in localStorage.
(function () {
  const D = window.SHOPKU_DATA;
  const I = window.SHOPKU_I18N;

  // ---------- storage (wrapped: private windows can throw) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("shopku." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("shopku." + k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
  };

  const state = {
    lang: store.get("lang", "ms"),
    cart: store.get("cart", []),          // [{ id, qty }]
    orders: store.get("orders", []),
    bookings: store.get("bookings", []),
    follows: store.get("follows", []),
    large: store.get("large", false),
    contrast: store.get("contrast", false),
    onboarded: store.get("onboarded", false),
    // per-view, not persisted
    pdQty: 1, talentTab: "products", talentState: "", talentType: "all",
    booking: null, obStep: 0, speaking: false,
  };
  const save = (...keys) => keys.forEach((k) => store.set(k, state[k]));

  // ---------- helpers ----------
  const t = (k) => (I[state.lang][k] != null ? I[state.lang][k] : k);
  const L = (o) => (o ? (o[state.lang] != null ? o[state.lang] : o.ms) : "");
  const rm = (n) => "RM" + Number(n).toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const product = (id) => D.products.find((p) => p.id === id);
  const service = (id) => D.services.find((s) => s.id === id);
  const talent = (id) => D.talents[id];
  const ngo = (id) => D.ngos[id];
  const newId = (prefix) => prefix + String(Date.now()).slice(-7);
  const stars = (n) => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
  const cartCount = () => state.cart.reduce((a, c) => a + c.qty, 0);
  const cartSubtotal = () => state.cart.reduce((a, c) => a + (product(c.id) ? product(c.id).price * c.qty : 0), 0);
  const shippingFee = (sub) => (sub === 0 || sub >= 50 ? 0 : 5);
  const okuShare = (amount) => amount * D.sharePct / 100;
  const impactTotal = () => D.impactBase
    + state.orders.reduce((a, o) => a + o.oku, 0)
    + state.bookings.reduce((a, b) => a + b.oku, 0);
  const locale = () => (state.lang === "ms" ? "ms-MY" : "en-MY");
  const fmtDate = (iso, opts) => new Date(iso).toLocaleDateString(locale(), opts || { weekday: "short", day: "numeric", month: "short" });

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 1800);
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) { toast("Text-to-speech not supported"); return; }
    if (state.speaking) { speechSynthesis.cancel(); state.speaking = false; render(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = state.lang === "ms" ? "ms-MY" : "en-GB";
    u.rate = 0.95;
    u.onend = u.onerror = () => { state.speaking = false; render(); };
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    state.speaking = true;
    render();
  }
  function stopSpeech() { if (state.speaking && "speechSynthesis" in window) speechSynthesis.cancel(); state.speaking = false; }

  // ---------- shared pieces ----------
  const ngoBadge = (tid) => `<span class="badge" title="${esc(t("verified_by"))} ${esc(ngo(talent(tid).ngo).name)}">✔ ${esc(t("verified"))} · ${esc(ngo(talent(tid).ngo).short)}</span>`;
  const okuBadge = (tl) => (tl.disability ? `<span class="badge oku">♿︎ ${esc(L(tl.disability))}</span>` : "");
  const avatar = (tl, cls) => `<div class="avatar ${cls || ""}" style="background:${tl.color}" role="img" aria-label="${esc(tl.name)}">${tl.avatar}</div>`;

  function productCard(p) {
    const tl = talent(p.talent);
    return `<a class="card" href="#/product/${p.id}" aria-label="${esc(L(p.name))}, ${rm(p.price)}, ${esc(tl.name)}">
      <div class="thumb" style="background:${p.color}"><span aria-hidden="true">${p.emoji}</span><span class="tag">✔ NGO</span></div>
      <div class="card-body">
        <div class="card-title">${esc(L(p.name))}</div>
        <div class="price">${rm(p.price)}</div>
        <div class="meta"><span><span class="stars" aria-hidden="true">★</span> ${p.rating}</span><span>${p.sold} ${esc(t("sold"))}</span></div>
        <div class="maker"><span aria-hidden="true">${tl.avatar}</span> ${esc(tl.name)} · ${esc(tl.state)}</div>
      </div>
    </a>`;
  }

  function serviceCard(s) {
    const tl = talent(s.talent);
    return `<a class="svc" href="#/book/${s.id}" aria-label="${esc(L(s.name))}, ${esc(t("from"))} ${rm(s.price)} ${esc(t("per"))} ${esc(L(s.unit))}">
      <div class="ic" style="background:${s.color}" aria-hidden="true">${s.icon}</div>
      <div class="info">
        <b>${esc(L(s.name))}</b>
        <span class="small muted">${esc(tl.name)} · ${esc(s.area)}</span>
        <div class="row wrap" style="gap:6px">${ngoBadge(s.talent)} ${okuBadge(tl)}</div>
        <span class="price">${esc(t("from"))} ${rm(s.price)}<small> ${esc(t("per"))}${esc(L(s.unit))}</small></span>
      </div>
      <span aria-hidden="true" class="muted">›</span>
    </a>`;
  }

  function talentCard(id) {
    const tl = talent(id);
    return `<a class="talent-card" href="#/talent/${id}">
      ${avatar(tl)}
      <div class="info">
        <b>${esc(tl.name)}</b>
        <span class="small muted">${esc(L(tl.skill))} · ${esc(tl.state)}</span>
        <div class="row wrap" style="gap:6px">${ngoBadge(id)} ${okuBadge(tl)}</div>
      </div>
      <span class="small"><span class="stars" aria-hidden="true">★</span> ${tl.rating}</span>
    </a>`;
  }

  const homeTop = () => `
    <div class="logo" aria-label="ShOpKU"><span class="logo-mark" aria-hidden="true">🛍️</span><span>ShOp<b>KU</b></span></div>
    <span style="flex:1"></span>
    <button class="icon-btn" data-action="toggle-lang" aria-label="${esc(t("language"))}: ${state.lang === "ms" ? "Bahasa Melayu" : "English"}"><small>${state.lang === "ms" ? "BM" : "EN"}</small></button>
    <button class="icon-btn" data-action="toggle-large" aria-pressed="${state.large}" aria-label="${esc(t("large_text"))}"><small>Aa</small></button>`;

  const subTop = (title, opts) => `
    <button class="icon-btn" data-action="back" aria-label="${esc(t("back"))}">←</button>
    <h2 id="view-title" tabindex="-1">${esc(title)}</h2>
    ${opts && opts.noCart ? "" : `<a class="icon-btn" href="#/cart" aria-label="${esc(t("nav_cart"))} (${cartCount()})">🛒${cartCount() ? `<small>${cartCount()}</small>` : ""}</a>`}`;

  const searchBar = (q) => `
    <form class="search" role="search" data-form="search" style="flex-basis:100%">
      <label class="sr-only" for="q">${esc(t("search_ph"))}</label>
      <input id="q" name="q" type="search" value="${esc(q || "")}" placeholder="${esc(t("search_ph"))}" autocomplete="off">
    </form>`;

  // ---------- views ----------
  const views = {};

  views.home = (_, query) => {
    const q = (query.get("q") || "").trim();
    const cat = query.get("cat") || "";
    let list = D.products;
    if (cat) list = list.filter((p) => p.cat === cat);
    let svcMatches = [];
    if (q) {
      const s = q.toLowerCase();
      const hit = (o) => (o.ms + " " + o.en).toLowerCase().includes(s);
      list = list.filter((p) => hit(p.name) || talent(p.talent).name.toLowerCase().includes(s));
      svcMatches = D.services.filter((x) => hit(x.name) || talent(x.talent).name.toLowerCase().includes(s));
    }
    const filtered = q || cat;
    const catLabel = cat ? L(D.categories.find((c) => c.id === cat).label) : "";

    const top = `<div class="row" style="flex-wrap:wrap;width:100%;gap:10px">${homeTop()}${searchBar(q)}</div>`;

    const cats = D.categories.map((c) => `
      <a class="cat" href="${cat === c.id ? "#/home" : "#/home?cat=" + c.id}" aria-pressed="${cat === c.id}">
        <span class="ic" aria-hidden="true">${c.icon}</span>${esc(L(c.label))}</a>`).join("") + `
      <a class="cat" href="#/services"><span class="ic" aria-hidden="true">🛎️</span>${esc(t("nav_services"))}</a>
      <a class="cat" href="#/talents"><span class="ic" aria-hidden="true">🤝</span>${esc(t("nav_talents"))}</a>`;

    const featured = ["t1", "t2", "t4", "t6", "t7", "t3"].map((id) => {
      const tl = talent(id);
      return `<a class="mini-talent" href="#/talent/${id}">${avatar(tl)}<b>${esc(tl.name)}</b><span>${esc(L(tl.skill))}</span></a>`;
    }).join("");

    const body = filtered ? `
      <div class="section">
        <div class="section-head"><h3 id="view-title" tabindex="-1">${q ? `${esc(t("results_for"))} “${esc(q)}”` : esc(catLabel)}</h3><a href="#/home">✕ ${esc(t("all"))}</a></div>
        ${svcMatches.length ? `<div class="stack" style="margin-bottom:12px">${svcMatches.map(serviceCard).join("")}</div>` : ""}
        ${list.length ? `<div class="grid">${list.map(productCard).join("")}</div>` : (svcMatches.length ? "" : `<p class="muted">${esc(t("no_items"))}</p>`)}
      </div>` : `
      <h1 class="sr-only" id="view-title" tabindex="-1">ShOpKU — ${esc(t("tagline"))}</h1>
      <div class="banners" aria-label="Promo">
        <a class="banner b1" href="#/home?cat=food"><span class="big" aria-hidden="true">🛍️</span><strong>${esc(t("banner_title"))}</strong><span>${esc(t("banner_sub"))}</span></a>
        <a class="banner b2" href="#/book/s1"><span class="big" aria-hidden="true">👕</span><strong>${esc(t("banner2_title"))}</strong><span>${esc(t("banner2_sub"))}</span></a>
        <a class="banner b3" href="#/about"><span class="big" aria-hidden="true">💚</span><strong>${esc(t("banner3_title"))}</strong><span>${esc(t("banner3_sub"))}</span></a>
      </div>
      <div class="impact" role="status">
        <span style="font-size:1.8rem" aria-hidden="true">💚</span>
        <div><div class="num">${rm(impactTotal())}</div><div class="lbl">${esc(t("impact_label"))} · ${Object.keys(D.talents).length} ${esc(t("nav_talents").toLowerCase())} · ${Object.keys(D.ngos).length} NGO</div></div>
      </div>
      <div class="section">
        <div class="section-head"><h3>${esc(t("categories"))}</h3></div>
        <div class="cats">${cats}</div>
      </div>
      <div class="section" style="padding-top:0">
        <div class="section-head"><h3>${esc(t("featured"))}</h3><a href="#/talents">${esc(t("see_all"))} ›</a></div>
        <div class="hstrip">${featured}</div>
      </div>
      <div class="section" style="padding-top:0">
        <div class="section-head"><h3>${esc(t("picks"))}</h3></div>
        <div class="grid">${list.map(productCard).join("")}</div>
      </div>
      <p class="disclaimer">${esc(t("sample_data"))}</p>`;
    return { top, body, nav: "home" };
  };

  views.product = ([id]) => {
    const p = product(id);
    if (!p) return views.home([], new URLSearchParams());
    const tl = talent(p.talent);
    const n = ngo(tl.ngo);
    const readText = `${L(p.name)}. ${rm(p.price)}. ${L(p.desc)} ${t("story")}: ${L(tl.story)}`;
    const body = `
      <div class="hero" style="background:${p.color}" role="img" aria-label="${esc(L(p.name))}">
        <span aria-hidden="true">${p.emoji}</span>
        <div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>
      </div>
      <div class="section">
        <div class="panel">
          <div class="row between">
            <div class="pd-price">${rm(p.price)}</div>
            <button class="btn btn-ghost" style="min-height:40px;padding:0 12px" data-action="speak" data-text="${esc(readText)}" aria-pressed="${state.speaking}">
              ${state.speaking ? "⏹ " + esc(t("stop")) : "🔊 " + esc(t("listen"))}</button>
          </div>
          <h1 class="pd-title" id="view-title" tabindex="-1">${esc(L(p.name))}</h1>
          <div class="row small muted wrap">
            <span><span class="stars" aria-hidden="true">${stars(p.rating)}</span> ${p.rating}</span>
            <span>· ${p.sold} ${esc(t("sold"))}</span>
            <span>· ${esc(t("stock"))}: ${p.stock}</span>
          </div>
          <p style="margin-top:10px">${esc(L(p.desc))}</p>
          <div class="row between" style="margin-top:14px">
            <span class="small" style="font-weight:700">${esc(t("qty"))}</span>
            <div class="qty" role="group" aria-label="${esc(t("qty"))}">
              <button data-action="pd-qty" data-delta="-1" aria-label="−1">−</button>
              <span aria-live="polite">${state.pdQty}</span>
              <button data-action="pd-qty" data-delta="1" aria-label="+1">+</button>
            </div>
          </div>
        </div>
        <a class="panel seller" href="#/talent/${p.talent}" style="display:flex">
          ${avatar(tl)}
          <div style="flex:1;display:flex;flex-direction:column;gap:4px">
            <b>${esc(tl.name)}</b>
            <span class="small muted">${esc(tl.state)} · <span class="stars" aria-hidden="true">★</span> ${tl.rating}</span>
            <div class="row wrap" style="gap:6px">${ngoBadge(p.talent)} ${okuBadge(tl)}</div>
          </div>
          <span class="link">${esc(t("visit_shop"))} ›</span>
        </a>
        <div class="panel">
          <h4>💛 ${esc(t("story"))}</h4>
          <p>${esc(L(tl.story))}</p>
          <p class="small muted" style="margin-top:8px">${esc(t("verified_by"))} <b>${esc(n.name)}</b></p>
        </div>
        <div class="oku-share"><span aria-hidden="true">💚</span> ${D.sharePct}% ${esc(t("to_oku"))} — ${rm(okuShare(p.price * state.pdQty))}</div>
      </div>
      <div class="actionbar">
        <button class="btn btn-ghost" data-action="add-cart" data-id="${p.id}">🛒 ${esc(t("add_cart"))}</button>
        <button class="btn btn-primary" data-action="buy-now" data-id="${p.id}">${esc(t("buy_now"))}</button>
      </div>`;
    return { top: subTop(L(D.categories.find((c) => c.id === p.cat).label)), body, nav: "home", titleInBody: true };
  };

  views.services = () => {
    const body = `
      <div class="section">
        <p class="muted small" style="margin:0 0 12px">${esc(t("services_sub"))}</p>
        <div class="stack">${D.services.map(serviceCard).join("")}</div>
      </div>`;
    return { top: `<h2 id="view-title" tabindex="-1" style="flex:1;margin:0;font-size:1.1rem">🛎️ ${esc(t("services_title"))}</h2>`, body, nav: "services" };
  };

  // next 7 days starting tomorrow
  function nextDays() {
    const out = [];
    const d = new Date(); d.setHours(0, 0, 0, 0);
    for (let i = 1; i <= 7; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push(x.toISOString()); }
    return out;
  }
  const TIMES = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
  const slotTaken = (di, ti) => (di * 3 + ti * 2) % 7 === 0; // fake "fully booked" slots

  views.book = ([id]) => {
    const s = service(id);
    if (!s) return views.services();
    const tl = talent(s.talent);
    if (!state.booking || state.booking.sid !== id) {
      state.booking = { sid: id, day: null, time: null, mode: s.mode[0], units: id === "s1" ? 5 : 1, notes: "" };
    }
    const b = state.booking;
    const days = nextDays();
    const total = s.price * b.units;
    const dis = tl.disability ? tl.disability.en : "";
    const body = `
      <div class="section">
        <div class="panel svc" style="box-shadow:none;padding:0">
          <div class="ic" style="background:${s.color}" aria-hidden="true">${s.icon}</div>
          <div class="info">
            <b>${esc(L(s.name))}</b>
            <span class="price">${rm(s.price)}<small> ${esc(t("per"))}${esc(L(s.unit))}</small></span>
            <span class="small muted">${esc(L(s.desc))}</span>
          </div>
        </div>
        <div class="panel">
          <div class="lbl small" style="font-weight:700;margin-bottom:8px">${esc(t("provider"))}</div>
          <a class="seller" href="#/talent/${s.talent}">${avatar(tl)}
            <div style="flex:1;display:flex;flex-direction:column;gap:4px"><b>${esc(tl.name)}</b>
              <span class="small muted">${esc(t("area"))}: ${esc(s.area)}</span>
              <div class="row wrap" style="gap:6px">${ngoBadge(s.talent)} ${okuBadge(tl)}</div></div></a>
          ${dis === "Deaf" ? `<div class="note-box" style="margin-top:10px"><span aria-hidden="true">💬</span>${esc(t("deaf_note"))}</div>` : ""}
          ${dis === "Visually impaired" ? `<div class="note-box" style="margin-top:10px"><span aria-hidden="true">🔊</span>${esc(t("blind_note"))}</div>` : ""}
        </div>
        <form class="panel" data-form="book" novalidate>
          <div class="field">
            <span class="lbl" id="lbl-date">${esc(t("date"))}</span>
            <div class="slots" role="group" aria-labelledby="lbl-date">
              ${days.map((d, i) => `<button type="button" class="slot" data-action="pick-day" data-v="${d}" aria-pressed="${b.day === d}">
                ${esc(fmtDate(d, { weekday: "short" }))}<b>${new Date(d).getDate()}</b></button>`).join("")}
            </div>
          </div>
          <div class="field">
            <span class="lbl" id="lbl-time">${esc(t("time"))}</span>
            <div class="slots" role="group" aria-labelledby="lbl-time">
              ${TIMES.map((tm, ti) => {
                const di = b.day ? days.indexOf(b.day) : -1;
                const taken = di >= 0 && slotTaken(di, ti);
                return `<button type="button" class="slot" data-action="pick-time" data-v="${tm}" aria-pressed="${b.time === tm}" ${taken ? "disabled" : ""}>${tm}</button>`;
              }).join("")}
            </div>
          </div>
          <div class="field">
            <span class="lbl">${esc(t("method"))}</span>
            <div class="radio-list">
              ${s.mode.map((m) => `<label class="radio"><input type="radio" name="mode" value="${m}" ${b.mode === m ? "checked" : ""}> ${esc(t("mode_" + m))}</label>`).join("")}
            </div>
          </div>
          <div class="field">
            <label for="units">${esc(t("amount"))} (${esc(L(s.unit))})</label>
            <div class="qty" role="group" aria-label="${esc(t("amount"))}">
              <button type="button" data-action="units" data-delta="-1" aria-label="−1">−</button>
              <span id="units" aria-live="polite">${b.units}</span>
              <button type="button" data-action="units" data-delta="1" aria-label="+1">+</button>
            </div>
          </div>
          <div class="field">
            <label for="notes">${esc(t("notes"))}</label>
            <textarea id="notes" name="notes" class="input" placeholder="${esc(t("notes_ph"))}">${esc(b.notes)}</textarea>
          </div>
          <div class="sum-row total"><span>${esc(t("est_total"))}</span><span class="price">${rm(total)}</span></div>
          <div class="oku-share"><span aria-hidden="true">💚</span> ${D.sharePct}% ${esc(t("to_oku"))} — ${rm(okuShare(total))}</div>
        </form>
      </div>
      <div class="actionbar"><button class="btn btn-primary" data-action="confirm-booking">✔ ${esc(t("confirm_booking"))} · ${rm(total)}</button></div>`;
    return { top: subTop(t("booking")), body, nav: "services" };
  };

  views.booked = ([id]) => {
    const b = state.bookings.find((x) => x.id === id);
    if (!b) return views.services();
    const s = service(b.sid);
    const tl = talent(s.talent);
    const body = `
      <div class="success">
        <div class="big" aria-hidden="true">📅</div>
        <h2 id="view-title" tabindex="-1">${esc(t("booking_done"))}</h2>
        <p class="muted">${esc(t("booking_done_sub"))}</p>
        <div class="panel receipt">
          <div class="sum-row"><span>${esc(t("booking_no"))}</span><b>${b.id}</b></div>
          <div class="sum-row"><span>${esc(L(s.name))}</span><b>${b.units} ${esc(L(s.unit))}</b></div>
          <div class="sum-row"><span>${esc(t("provider"))}</span><b>${esc(tl.name)}</b></div>
          <div class="sum-row"><span>${esc(t("date"))}</span><b>${esc(fmtDate(b.day))}, ${b.time}</b></div>
          <div class="sum-row"><span>${esc(t("method"))}</span><b>${esc(t("mode_" + b.mode))}</b></div>
          <div class="sum-row total"><span>${esc(t("total"))}</span><span class="price">${rm(b.total)}</span></div>
          <div class="oku-share"><span aria-hidden="true">💚</span> ${rm(b.oku)} ${esc(t("impact_msg"))} ${esc(tl.name)}</div>
        </div>
        <div class="stack" style="margin-top:16px">
          <a class="btn btn-brand btn-block" href="#/profile">${esc(t("my_bookings"))}</a>
          <a class="btn btn-outline btn-block" href="#/home">${esc(t("back_home"))}</a>
        </div>
      </div>`;
    return { top: `<h2 style="flex:1;margin:0;font-size:1.1rem">ShOpKU</h2>`, body, nav: "services" };
  };

  views.talents = () => {
    const states = [...new Set(Object.values(D.talents).map((x) => x.state))].sort();
    const ids = Object.keys(D.talents).filter((id) => {
      const tl = talent(id);
      if (state.talentState && tl.state !== state.talentState) return false;
      const hasP = D.products.some((p) => p.talent === id);
      const hasS = D.services.some((s) => s.talent === id);
      if (state.talentType === "products" && !hasP) return false;
      if (state.talentType === "services" && !hasS) return false;
      return true;
    });
    const typeChip = (v, label) => `<button class="chip" data-action="talent-type" data-v="${v}" aria-pressed="${state.talentType === v}">${esc(label)}</button>`;
    const body = `
      <div class="section">
        <p class="muted small" style="margin:0 0 12px">${esc(t("talents_sub"))}</p>
        <div class="chips" style="margin-bottom:12px">
          ${typeChip("all", t("all"))}${typeChip("products", t("products"))}${typeChip("services", t("nav_services"))}
          <label class="sr-only" for="st">${esc(t("state"))}</label>
          <select id="st" class="chip" data-change="talent-state">
            <option value="">${esc(t("all_states"))}</option>
            ${states.map((s) => `<option ${state.talentState === s ? "selected" : ""}>${esc(s)}</option>`).join("")}
          </select>
        </div>
        <div class="stack">${ids.length ? ids.map(talentCard).join("") : `<p class="muted">${esc(t("no_items"))}</p>`}</div>
      </div>`;
    return { top: `<h2 id="view-title" tabindex="-1" style="flex:1;margin:0;font-size:1.1rem">🤝 ${esc(t("talents_title"))}</h2>`, body, nav: "talents" };
  };

  views.talent = ([id]) => {
    const tl = talent(id);
    if (!tl) return views.talents();
    const n = ngo(tl.ngo);
    const prods = D.products.filter((p) => p.talent === id);
    const svcs = D.services.filter((s) => s.talent === id);
    const revs = D.reviews.filter((r) => r.talent === id);
    const following = state.follows.includes(id);
    // default to the tab that has content
    if (state.talentTab === "products" && !prods.length && svcs.length) state.talentTab = "services";
    const tab = (v, label, count) => `<button role="tab" data-action="talent-tab" data-v="${v}" aria-selected="${state.talentTab === v}">${esc(label)}${count != null ? ` (${count})` : ""}</button>`;
    let content = "";
    if (state.talentTab === "products") content = prods.length ? `<div class="grid">${prods.map(productCard).join("")}</div>` : `<p class="muted">${esc(t("no_items"))}</p>`;
    if (state.talentTab === "services") content = svcs.length ? `<div class="stack">${svcs.map(serviceCard).join("")}</div>` : `<p class="muted">${esc(t("no_items"))}</p>`;
    if (state.talentTab === "reviews") content = revs.map((r) => `<div class="panel"><div class="row between"><b>${esc(r.who)}</b><span class="stars" aria-label="${r.stars}/5">${stars(r.stars)}</span></div><p style="margin-top:6px">${esc(L(r.text))}</p></div>`).join("") || `<p class="muted">${esc(t("no_items"))}</p>`;
    if (state.talentTab === "about") content = `
      <div class="panel"><h4>💛 ${esc(t("about"))}</h4><p>${esc(L(tl.story))}</p>
        <button class="btn btn-ghost" style="margin-top:12px;min-height:40px" data-action="speak" data-text="${esc(tl.name + ". " + L(tl.story))}">${state.speaking ? "⏹ " + esc(t("stop")) : "🔊 " + esc(t("listen"))}</button></div>
      <div class="panel"><h4>🏛️ ${esc(t("verified_by"))}</h4><p><b>${esc(n.name)}</b><br><span class="muted small">${esc(n.state)}</span></p></div>
      ${tl.disability ? "" : `<p class="small muted">🔒 ${esc(t("disability_hidden"))}</p>`}`;

    const body = `
      <div class="profile-head">
        ${avatar(tl, "lg")}
        <h2 id="view-title" tabindex="-1">${esc(tl.name)}</h2>
        <div class="small" style="opacity:.92">${esc(L(tl.skill))} · ${esc(tl.state)}</div>
        <div class="row wrap" style="justify-content:center;gap:6px;margin-top:8px">${ngoBadge(id)} ${okuBadge(tl)}</div>
        <div class="stats">
          <div><b>★ ${tl.rating}</b><span>${esc(t("reviews"))}</span></div>
          <div><b>${tl.sold}</b><span>${esc(t("sold"))}</span></div>
          <div><b>${tl.since}</b><span>${esc(t("since"))}</span></div>
        </div>
        <button class="btn ${following ? "btn-ghost" : "btn-primary"}" style="margin-top:14px;min-width:160px" data-action="follow" data-id="${id}" aria-pressed="${following}">
          ${following ? "💚 " + esc(t("following")) : "🤍 " + esc(t("follow"))}</button>
      </div>
      <div class="tabs" role="tablist">
        ${tab("products", t("products"), prods.length)}${tab("services", t("nav_services"), svcs.length)}${tab("reviews", t("reviews"), revs.length)}${tab("about", t("about"))}
      </div>
      <div class="section" role="tabpanel">${content}</div>`;
    return { top: subTop(tl.name), body, nav: "talents", titleInBody: true };
  };

  views.cart = () => {
    if (!state.cart.length) {
      return {
        top: `<h2 id="view-title" tabindex="-1" style="flex:1;margin:0;font-size:1.1rem">🛒 ${esc(t("cart_title"))}</h2>`,
        body: `<div class="empty"><div class="big" aria-hidden="true">🛒</div><h3>${esc(t("cart_empty"))}</h3><p class="muted">${esc(t("cart_empty_sub"))}</p>
          <a class="btn btn-primary" href="#/home">${esc(t("shop_now"))}</a></div>`,
        nav: "cart",
      };
    }
    const sub = cartSubtotal();
    const ship = shippingFee(sub);
    const items = state.cart.map((c) => {
      const p = product(c.id);
      const tl = talent(p.talent);
      return `<div class="cart-item">
        <a class="thumb" href="#/product/${p.id}" style="background:${p.color}" aria-label="${esc(L(p.name))}"><span aria-hidden="true">${p.emoji}</span></a>
        <div class="info">
          <b>${esc(L(p.name))}</b>
          <span class="small muted">${esc(tl.name)}</span>
          <div class="row between">
            <span class="price">${rm(p.price * c.qty)}</span>
            <div class="qty" role="group" aria-label="${esc(t("qty"))}">
              <button data-action="cart-qty" data-id="${p.id}" data-delta="-1" aria-label="${c.qty === 1 ? esc(t("remove")) : "−1"}">${c.qty === 1 ? "🗑" : "−"}</button>
              <span>${c.qty}</span>
              <button data-action="cart-qty" data-id="${p.id}" data-delta="1" aria-label="+1">+</button>
            </div>
          </div>
        </div>
      </div>`;
    }).join("");
    const body = `
      <div class="section"><div class="stack">${items}</div>
        <div class="panel" style="margin-top:12px">
          <div class="sum-row"><span>${esc(t("subtotal"))}</span><span>${rm(sub)}</span></div>
          <div class="sum-row"><span>${esc(t("shipping"))}</span><span>${ship ? rm(ship) : `<b style="color:var(--ok)">${esc(t("free"))}</b>`}</span></div>
          <div class="sum-row total"><span>${esc(t("total"))}</span><span class="price">${rm(sub + ship)}</span></div>
          <div class="oku-share"><span aria-hidden="true">💚</span> ${rm(okuShare(sub))} ${esc(t("to_oku"))}</div>
        </div>
      </div>
      <div class="actionbar"><a class="btn btn-primary" href="#/checkout">${esc(t("checkout"))} (${cartCount()})</a></div>`;
    return { top: `<h2 id="view-title" tabindex="-1" style="flex:1;margin:0;font-size:1.1rem">🛒 ${esc(t("cart_title"))} (${cartCount()})</h2>`, body, nav: "cart" };
  };

  views.checkout = () => {
    if (!state.cart.length) return views.cart();
    const sub = cartSubtotal();
    const ship = shippingFee(sub);
    const body = `
      <form class="section" data-form="checkout">
        <div class="panel">
          <div class="field" style="margin:0">
            <label for="addr">📍 ${esc(t("address"))}</label>
            <textarea id="addr" name="addr" class="input" required>Nur Aisyah, 012-345 6789
No. 12, Jalan SS15/4, 47500 Subang Jaya, Selangor</textarea>
          </div>
        </div>
        <div class="panel">
          <div class="field" style="margin:0">
            <span class="lbl">💳 ${esc(t("payment"))}</span>
            <div class="radio-list">
              <label class="radio"><input type="radio" name="pay" value="fpx" checked> 🏦 ${esc(t("pay_fpx"))}</label>
              <label class="radio"><input type="radio" name="pay" value="ewallet"> 📲 ${esc(t("pay_ewallet"))}</label>
              <label class="radio"><input type="radio" name="pay" value="cod"> 💵 ${esc(t("pay_cod"))}</label>
            </div>
          </div>
        </div>
        <div class="panel">
          ${state.cart.map((c) => { const p = product(c.id); return `<div class="sum-row"><span>${p.emoji} ${esc(L(p.name))} × ${c.qty}</span><span>${rm(p.price * c.qty)}</span></div>`; }).join("")}
          <div class="sum-row"><span>${esc(t("shipping"))}</span><span>${ship ? rm(ship) : esc(t("free"))}</span></div>
          <div class="sum-row total"><span>${esc(t("total"))}</span><span class="price">${rm(sub + ship)}</span></div>
          <div class="oku-share"><span aria-hidden="true">💚</span> ${rm(okuShare(sub))} ${esc(t("to_oku"))}</div>
        </div>
        <p class="small muted" style="text-align:center">ℹ️ ${esc(t("demo_pay"))}</p>
      </form>
      <div class="actionbar"><button class="btn btn-primary" data-action="place-order">${esc(t("place_order"))} · ${rm(sub + ship)}</button></div>`;
    return { top: subTop(t("checkout"), { noCart: true }), body, nav: "cart" };
  };

  views.ordered = ([id]) => {
    const o = state.orders.find((x) => x.id === id);
    if (!o) return views.home([], new URLSearchParams());
    const makers = [...new Set(o.items.map((i) => talent(product(i.id).talent).name))];
    const body = `
      <div class="success">
        <div class="big" aria-hidden="true">🎉</div>
        <h2 id="view-title" tabindex="-1">${esc(t("order_done"))}</h2>
        <p class="muted">${esc(t("order_done_sub"))}</p>
        <div class="panel receipt">
          <div class="sum-row"><span>${esc(t("order_no"))}</span><b>${o.id}</b></div>
          ${o.items.map((i) => { const p = product(i.id); return `<div class="sum-row"><span>${p.emoji} ${esc(L(p.name))} × ${i.qty}</span><span>${rm(p.price * i.qty)}</span></div>`; }).join("")}
          <div class="sum-row total"><span>${esc(t("total"))}</span><span class="price">${rm(o.total)}</span></div>
          <div class="oku-share" style="flex-direction:column;align-items:flex-start;gap:2px">
            <span style="font-size:1.3rem">💚 ${rm(o.oku)}</span>
            <span>${esc(t("impact_msg"))} ${esc(makers.join(", "))}</span>
          </div>
        </div>
        <div class="impact" style="margin:14px 0 0"><span style="font-size:1.6rem" aria-hidden="true">📈</span>
          <div style="text-align:left"><div class="num">${rm(impactTotal())}</div><div class="lbl">${esc(t("impact_label"))}</div></div></div>
        <div class="stack" style="margin-top:16px">
          <a class="btn btn-brand btn-block" href="#/profile">${esc(t("view_orders"))}</a>
          <a class="btn btn-outline btn-block" href="#/home">${esc(t("back_home"))}</a>
        </div>
      </div>`;
    return { top: `<h2 style="flex:1;margin:0;font-size:1.1rem">ShOpKU</h2>`, body, nav: "cart" };
  };

  views.profile = () => {
    const orders = state.orders.slice().reverse();
    const bookings = state.bookings.slice().reverse();
    const body = `
      <div class="profile-head">
        <div class="avatar lg" style="background:#FDE68A" aria-hidden="true">🙋🏻‍♀️</div>
        <h2 id="view-title" tabindex="-1">Nur Aisyah</h2>
        <div class="small" style="opacity:.9">Subang Jaya, Selangor</div>
        <div class="stats">
          <div><b>${state.orders.length}</b><span>${esc(t("my_orders"))}</span></div>
          <div><b>${state.bookings.length}</b><span>${esc(t("my_bookings"))}</span></div>
          <div><b>${state.follows.length}</b><span>${esc(t("following"))}</span></div>
        </div>
      </div>
      <div class="section">
        <div class="panel">
          <h4>📦 ${esc(t("my_orders"))}</h4>
          ${orders.length ? orders.map((o) => `<div class="list-row"><span style="font-size:1.4rem" aria-hidden="true">${product(o.items[0].id).emoji}</span>
            <div class="grow"><b class="small">${o.id}</b><div class="small muted">${esc(fmtDate(o.at))} · ${o.items.reduce((a, i) => a + i.qty, 0)} ${esc(o.items.reduce((a, i) => a + i.qty, 0) === 1 ? "item" : t("items"))}</div></div>
            <div style="text-align:right"><div class="price small">${rm(o.total)}</div><span class="badge">${esc(t("status_paid"))}</span></div></div>`).join("") : `<p class="small muted">${esc(t("none_yet"))}</p>`}
        </div>
        <div class="panel">
          <h4>📅 ${esc(t("my_bookings"))}</h4>
          ${bookings.length ? bookings.map((b) => { const s = service(b.sid); return `<a class="list-row" href="#/booked/${b.id}"><span style="font-size:1.4rem" aria-hidden="true">${s.icon}</span>
            <div class="grow"><b class="small">${esc(L(s.name))}</b><div class="small muted">${esc(fmtDate(b.day))}, ${b.time} · ${esc(talent(s.talent).name)}</div></div>
            <div style="text-align:right"><div class="price small">${rm(b.total)}</div><span class="badge">${esc(t("status_booked"))}</span></div></a>`; }).join("") : `<p class="small muted">${esc(t("none_yet"))}</p>`}
        </div>
        <div class="panel">
          <h4>⚙️ ${esc(t("settings"))} · ${esc(t("a11y"))}</h4>
          <div class="list-row"><span class="grow">🌐 ${esc(t("language"))}</span>
            <div class="seg" role="group" aria-label="${esc(t("language"))}">
              <button data-action="set-lang" data-v="ms" aria-pressed="${state.lang === "ms"}">BM</button>
              <button data-action="set-lang" data-v="en" aria-pressed="${state.lang === "en"}">EN</button>
            </div></div>
          <label class="list-row"><span class="grow">🔠 ${esc(t("large_text"))}</span>
            <span class="switch"><input type="checkbox" data-change="large" ${state.large ? "checked" : ""}><span></span></span></label>
          <label class="list-row"><span class="grow">🌓 ${esc(t("high_contrast"))}</span>
            <span class="switch"><input type="checkbox" data-change="contrast" ${state.contrast ? "checked" : ""}><span></span></span></label>
        </div>
        <div class="panel">
          <a class="list-row" href="#/about"><span class="grow">💚 ${esc(t("about_us"))} & ${esc(t("partners"))}</span><span aria-hidden="true">›</span></a>
          <button class="list-row" style="width:100%;border:0;background:none;text-align:left;padding:12px 0" data-action="reset"><span class="grow">↺ ${esc(t("reset"))}</span></button>
        </div>
        <p class="disclaimer">${esc(t("sample_data"))}</p>
      </div>`;
    return { top: `<h2 style="flex:1;margin:0;font-size:1.1rem">👤 ${esc(t("profile_title"))}</h2>`, body, nav: "profile" };
  };

  views.about = () => {
    const how = [["🏛️", "how1"], ["🛍️", "how2"], ["💚", "how3"]].map(([ic, k], i) =>
      `<div class="list-row"><span class="avatar" style="width:48px;height:48px;font-size:1.4rem;margin:0;background:var(--brand-soft)" aria-hidden="true">${ic}</span>
        <div class="grow"><b>${i + 1}. ${esc(t(k + "_t"))}</b><div class="small muted">${esc(t(k + "_b"))}</div></div></div>`).join("");
    const partners = Object.values(D.ngos).map((n) =>
      `<div class="list-row"><span aria-hidden="true">🏛️</span><div class="grow"><b class="small">${esc(n.name)}</b><div class="small muted">${esc(n.short)} · ${esc(n.state)}</div></div></div>`).join("");
    const body = `
      <div class="section">
        <div class="panel" style="text-align:center">
          <div class="logo" style="justify-content:center;color:var(--brand-dark);font-size:1.6rem"><span class="logo-mark" style="background:var(--brand-soft)" aria-hidden="true">🛍️</span><span>ShOp<b style="color:var(--accent)">KU</b></span></div>
          <p style="margin-top:8px"><b>${esc(t("tagline"))}</b></p>
          <p class="small muted" style="margin-top:8px">${esc(t("about_body"))}</p>
        </div>
        <div class="panel">${how}</div>
        <div class="panel"><h4>🤝 ${esc(t("partners"))}</h4>${partners}</div>
        <div class="impact" style="margin:0"><span style="font-size:1.8rem" aria-hidden="true">💚</span>
          <div><div class="num">${rm(impactTotal())}</div><div class="lbl">${esc(t("impact_label"))}</div></div></div>
        <p class="disclaimer">${esc(t("sample_data"))}</p>
      </div>`;
    return { top: subTop(t("about_us")), body, nav: "profile" };
  };

  // ---------- onboarding ----------
  function renderOnboard() {
    const el = document.getElementById("onboard");
    if (state.onboarded) { el.hidden = true; el.innerHTML = ""; return; }
    el.hidden = false;
    const slides = [
      { art: "🛍️", title: "ShOpKU", body: t("tagline") },
      { art: "🏛️", title: t("how1_t"), body: t("how1_b") },
      { art: "💚", title: t("how3_t"), body: t("how3_b") },
    ];
    const s = slides[state.obStep];
    const last = state.obStep === slides.length - 1;
    el.innerHTML = `
      <div class="slide" aria-live="polite">
        <div class="art" aria-hidden="true">${s.art}</div>
        <h2>${state.obStep === 0 ? `ShOp<span style="color:var(--accent)">KU</span>` : esc(s.title)}</h2>
        <p>${esc(s.body)}</p>
        ${state.obStep === 0 ? `<div style="margin-top:10px"><div class="small muted" style="margin-bottom:6px">${esc(t("choose_lang"))}</div>
          <div class="seg" role="group" aria-label="${esc(t("choose_lang"))}">
            <button data-action="set-lang" data-v="ms" aria-pressed="${state.lang === "ms"}">Bahasa Melayu</button>
            <button data-action="set-lang" data-v="en" aria-pressed="${state.lang === "en"}">English</button>
          </div></div>` : ""}
      </div>
      <div class="foot">
        <div class="pager" aria-hidden="true">${slides.map((_, i) => `<i class="${i === state.obStep ? "on" : ""}"></i>`).join("")}</div>
        <button class="btn btn-primary btn-block" data-action="${last ? "ob-done" : "ob-next"}">${esc(last ? t("start") : t("next"))}</button>
        ${last ? "" : `<button class="btn btn-block" style="background:none;color:var(--muted)" data-action="ob-done">${esc(t("skip"))}</button>`}
      </div>`;
  }

  // ---------- router / render ----------
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "") || "home";
    const [path, qs] = raw.split("?");
    const [name, ...params] = path.split("/");
    return { name: views[name] ? name : "home", params, query: new URLSearchParams(qs || "") };
  }

  let lastRoute = "";
  function render() {
    const html = document.documentElement;
    html.lang = state.lang === "ms" ? "ms" : "en";
    html.dataset.text = state.large ? "large" : "normal";
    html.dataset.contrast = state.contrast ? "high" : "normal";

    const r = parseHash();
    const routeKey = location.hash;
    const routeChanged = routeKey !== lastRoute;
    const main = document.getElementById("view");
    const scroll = main.scrollTop;
    const v = views[r.name](r.params, r.query);

    document.getElementById("top").innerHTML = v.top;
    main.innerHTML = v.body;
    document.querySelectorAll(".bottomnav a").forEach((a) => {
      if (a.dataset.nav === v.nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      a.querySelector(".lbl").textContent = t("nav_" + a.dataset.nav);
    });
    const bubble = document.getElementById("cart-bubble");
    bubble.textContent = cartCount();
    bubble.hidden = !cartCount();
    document.title = "ShOpKU — " + t("tagline");

    if (routeChanged) {
      main.scrollTop = 0;
      const h = document.getElementById("view-title");
      if (h && lastRoute) h.focus({ preventScroll: true });
      lastRoute = routeKey;
    } else {
      main.scrollTop = scroll;
    }
    renderOnboard();
  }

  window.addEventListener("hashchange", () => {
    stopSpeech();
    const r = parseHash();
    if (r.name === "product") state.pdQty = 1;
    if (r.name === "talent") state.talentTab = "products";
    render();
  });

  // ---------- actions ----------
  function addToCart(id, qty) {
    const line = state.cart.find((c) => c.id === id);
    if (line) line.qty += qty; else state.cart.push({ id, qty });
    save("cart");
  }

  const actions = {
    "back": () => (history.length > 1 ? history.back() : (location.hash = "#/home")),
    "toggle-lang": () => { state.lang = state.lang === "ms" ? "en" : "ms"; save("lang"); render(); },
    "set-lang": (el) => { state.lang = el.dataset.v; save("lang"); render(); },
    "toggle-large": () => { state.large = !state.large; save("large"); render(); },
    "speak": (el) => speak(el.dataset.text),
    "pd-qty": (el) => {
      const p = product(parseHash().params[0]);
      state.pdQty = Math.max(1, Math.min(p.stock, state.pdQty + Number(el.dataset.delta)));
      render();
    },
    "add-cart": (el) => { addToCart(el.dataset.id, state.pdQty); toast("✔ " + t("added")); render(); },
    "buy-now": (el) => { addToCart(el.dataset.id, state.pdQty); location.hash = "#/checkout"; },
    "cart-qty": (el) => {
      const line = state.cart.find((c) => c.id === el.dataset.id);
      line.qty += Number(el.dataset.delta);
      if (line.qty <= 0) state.cart = state.cart.filter((c) => c !== line);
      save("cart"); render();
    },
    "place-order": () => {
      const form = document.querySelector('[data-form="checkout"]');
      if (!form.addr.value.trim()) { form.addr.focus(); return; }
      const sub = cartSubtotal();
      const order = { id: newId("SK"), at: new Date().toISOString(), items: state.cart.slice(), total: sub + shippingFee(sub), oku: okuShare(sub), pay: form.pay.value };
      state.orders.push(order);
      state.cart = [];
      save("orders", "cart");
      location.hash = "#/ordered/" + order.id;
    },
    "pick-day": (el) => { syncBookingNotes(); state.booking.day = el.dataset.v; state.booking.time = null; render(); },
    "pick-time": (el) => { syncBookingNotes(); state.booking.time = el.dataset.v; render(); },
    "units": (el) => { syncBookingNotes(); state.booking.units = Math.max(1, state.booking.units + Number(el.dataset.delta)); render(); },
    "confirm-booking": () => {
      syncBookingNotes();
      const b = state.booking;
      if (!b.day || !b.time) { toast("⚠️ " + t("pick_slot")); return; }
      const s = service(b.sid);
      const total = s.price * b.units;
      const rec = { id: newId("BK"), sid: b.sid, day: b.day, time: b.time, mode: b.mode, units: b.units, notes: b.notes, total, oku: okuShare(total), at: new Date().toISOString() };
      state.bookings.push(rec);
      state.booking = null;
      save("bookings");
      location.hash = "#/booked/" + rec.id;
    },
    "talent-type": (el) => { state.talentType = el.dataset.v; render(); },
    "talent-tab": (el) => { stopSpeech(); state.talentTab = el.dataset.v; render(); },
    "follow": (el) => {
      const id = el.dataset.id;
      state.follows = state.follows.includes(id) ? state.follows.filter((x) => x !== id) : state.follows.concat(id);
      save("follows"); render();
    },
    "reset": () => {
      state.cart = []; state.orders = []; state.bookings = []; state.follows = []; state.onboarded = false; state.obStep = 0;
      save("cart", "orders", "bookings", "follows", "onboarded");
      toast(t("reset_done"));
      location.hash = "#/home"; render();
    },
    "ob-next": () => { state.obStep++; renderOnboard(); },
    "ob-done": () => { state.onboarded = true; save("onboarded"); renderOnboard(); },
  };

  // keep booking-form fields that aren't re-rendered from buttons in sync
  function syncBookingNotes() {
    const form = document.querySelector('[data-form="book"]');
    if (!form || !state.booking) return;
    state.booking.notes = form.notes.value;
    const m = form.querySelector('input[name="mode"]:checked');
    if (m) state.booking.mode = m.value;
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    e.preventDefault();
    actions[el.dataset.action](el);
  });

  document.addEventListener("change", (e) => {
    const el = e.target;
    const k = el.dataset.change;
    if (k === "large") { state.large = el.checked; save("large"); render(); }
    if (k === "contrast") { state.contrast = el.checked; save("contrast"); render(); }
    if (k === "talent-state") { state.talentState = el.value; render(); }
  });

  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (form.dataset.form === "search") {
      e.preventDefault();
      const q = form.q.value.trim();
      location.hash = q ? "#/home?q=" + encodeURIComponent(q) : "#/home";
    } else if (form.dataset.form === "book" || form.dataset.form === "checkout") {
      e.preventDefault();
    }
  });

  render();
})();
