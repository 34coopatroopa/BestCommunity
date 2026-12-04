/* WP4 — S04 Event Spaces (5:122), S05 Book a Space (5:341), S06 Equipment Rental (5:465),
   S07 Catering (5:651), S08 Event Package Builder (6:242). Prices/availability are demo data. */
(function () {
  const { esc, icon, badge, pageHeader, field, choice, lines, steps, demoNote, validate, formData } = BCS.ui;
  const S = BCS.store;
  const D = BCS.data;
  const cal = D.calendar;

  const dateLabel = (day) => new Date(cal.year, cal.month, day)
    .toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  const dayStatus = (d) => cal.booked.includes(d) ? "booked" : cal.partly.includes(d) ? "partly" : "open";
  const openDays = () => Array.from({ length: cal.days }, (_, i) => i + 1).filter((d) => dayStatus(d) !== "booked");

  /* ---------------- S04 ---------------- */
  BCS.route("/event-spaces", "S04", () => {
    const sel = S.get().pkg.space.day;
    const cells = [];
    for (let i = 0; i < cal.firstDow; i++) cells.push('<span aria-hidden="true"></span>');
    for (let d = 1; d <= cal.days; d++) {
      const st = dayStatus(d);
      const label = { open: "Open", partly: "Partly open", booked: "Booked" }[st];
      cells.push(st === "booked"
        ? `<span class="cal-day booked" role="gridcell" aria-label="${dateLabel(d)}, booked"><b>${d}</b><small>${label}</small></span>`
        : `<a class="cal-day ${st}${d === sel ? " selected" : ""}" role="gridcell" href="#/book-space?space=main-hall&day=${d}" aria-label="${dateLabel(d)}, ${label.toLowerCase()} — book Main Hall"><b>${d}</b><small>${label}</small></a>`);
    }
    return {
      title: "Event spaces",
      html: `
        ${pageHeader([["Home", "#/"], ["Services", "#/services"], ["Event spaces", ""]], "Event spaces",
          "Rent our main hall, garden pavilion, or meeting rooms for weddings, community meetings, funerals, and celebrations.")}
        <section class="section"><div class="container stack">
          <div class="grid grid-3">
            ${D.spaces.map((s) => `
              <article class="card space-card">
                <div class="img-ph" role="img" aria-label="Photo of ${esc(s.name)} (placeholder)">${icon("building")}</div>
                <div class="body">
                  <h2>${esc(s.name)}</h2>
                  <p class="muted small">${esc(s.uses)}</p>
                  <div class="pill-row"><span class="pill pill-teal">Up to ${s.capacity} guests</span><span class="pill pill-orange">$${s.price} / ${s.unit}</span></div>
                  <a class="btn btn-primary btn-block" href="#/book-space?space=${s.id}" aria-label="Book ${esc(s.name)}">Book this space</a>
                </div>
              </article>`).join("")}
          </div>
          <div class="card">
            <div class="calendar-head">
              <h2 id="cal-h">Main Hall availability</h2>
              <div class="month-nav">
                <button type="button" disabled aria-label="Previous month (not available in demo)" title="Only November 2026 is available in this demo">‹</button>
                <span aria-live="polite">${cal.label}</span>
                <button type="button" disabled aria-label="Next month (not available in demo)" title="Only November 2026 is available in this demo">›</button>
              </div>
            </div>
            <div class="cal" role="grid" aria-labelledby="cal-h">
              ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<span class="dow" role="columnheader">${d}</span>`).join("")}
              ${cells.join("")}
            </div>
            <div class="legend" aria-hidden="true">
              <span><i style="background:var(--mint-100)"></i>Open</span>
              <span><i style="background:var(--peach-100)"></i>Partly open</span>
              <span><i style="background:var(--stone)"></i>Booked</span>
            </div>
            <p class="small muted" style="margin-top:10px">Pick an open day to start a Main Hall booking.</p>
          </div>
          <div class="callout callout-peach">
            <div class="grow"><h2>Planning a full event?</h2><p class="muted">Bundle the space with equipment and catering and pay once.</p></div>
            <a class="btn btn-accent" href="#/event-package">Build an event package</a>
          </div>
        </div></section>`
    };
  });

  /* ---------------- S05 ---------------- */
  BCS.route("/book-space", "S05", (params) => {
    const st = S.get();
    const sp = Object.assign({}, st.pkg.space);
    if (params.space && D.spaces.some((s) => s.id === params.space)) sp.id = params.space;
    if (params.day && dayStatus(+params.day) !== "booked") { sp.day = +params.day; sp.date = dateLabel(+params.day); }
    const space = D.spaces.find((s) => s.id === sp.id);
    const user = st.user;
    return {
      title: "Book " + space.name,
      html: `
        ${pageHeader([["Home", "#/"], ["Event spaces", "#/event-spaces"], ["Book", ""]], "Book the " + space.name,
          "Tell us about your event. Staff confirm every booking within one business day.")}
        <section class="section"><div class="container layout-main-side">
          <form class="card form-card stack" id="book-form" novalidate aria-labelledby="ed-h">
            <h2 id="ed-h">Event details</h2>
            <div class="error-summary"></div>
            <input type="hidden" name="space" value="${sp.id}">
            <div class="form-grid">
              ${field({ label: "Event type", name: "eventType", type: "select", value: sp.eventType, options: D.eventTypes, required: true })}
              ${field({ label: "Expected guests", name: "guests", type: "number", value: sp.guests, required: true, rule: "positive", attrs: 'min="1" inputmode="numeric"' })}
            </div>
            <div class="form-grid form-grid-3">
              ${field({ label: "Date", name: "day", type: "select", value: sp.day, options: openDays().map((d) => ({ value: d, label: dateLabel(d) + (dayStatus(d) === "partly" ? " (partly open)" : "") })), required: true })}
              ${field({ label: "Start time", name: "start", type: "select", value: sp.start, options: D.times })}
              ${field({ label: "End time", name: "end", type: "select", value: sp.end, options: D.times })}
            </div>
            <div class="form-grid">
              ${field({ label: "Contact name", name: "contact", value: sp.contact || (user ? user.first + " " + (user.last || "") : ""), placeholder: "Maria Lopez", required: true, attrs: 'autocomplete="name"' })}
              ${field({ label: "Phone", name: "phone", type: "tel", value: sp.phone || (user && user.phone) || "", placeholder: "(515) 555-0100", required: true, rule: "phone", attrs: 'autocomplete="tel"' })}
            </div>
            ${field({ label: "Notes for staff", name: "notes", type: "textarea", value: sp.notes, placeholder: "Setup needs, accessibility needs, or questions" })}
            ${BCS.ui.choiceGroup("Add to this booking", "checkbox", "addons", [["Equipment rental", "equipment"], ["Catering", "catering"]])}
          </form>
          <aside class="card stack sticky-side" aria-labelledby="sum-h">
            <h2 id="sum-h">Summary</h2>
            <div id="sum-lines"></div>
            <p class="small muted">Free cancellation up to 14 days before your event. Deposit returned within 7 days after.</p>
            <button class="btn btn-primary btn-block" type="submit" form="book-form" id="pay-btn">Continue to payment</button>
            <button class="btn btn-secondary btn-block" type="button" id="add-both">Add equipment &amp; catering</button>
          </aside>
        </div></section>`,
      init(root) {
        const f = root.querySelector("#book-form");
        const read = () => {
          const d = formData(f);
          return Object.assign({}, sp, { id: d.space, eventType: d.eventType, guests: Number(d.guests) || 0, day: +d.day,
            date: dateLabel(+d.day), start: d.start, end: d.end, contact: d.contact.trim(), phone: d.phone.trim(), notes: d.notes });
        };
        const refresh = () => {
          const cur = read();
          const c = S.calc.space(cur);
          const timeOk = c.hours > 0;
          root.querySelector("#sum-lines").innerHTML = lines([
            ["Space", c.space.name], ["Date", cur.date], ["Time", `${cur.start} – ${cur.end}`],
            ["Rental fee", S.money(c.fee) + (c.space.unit === "hour" ? ` (${c.hours} h)` : "")],
            ["Refundable deposit", S.money(c.deposit)]
          ], ["Due today", S.money(c.dueToday)]) + (timeOk ? "" : '<p class="field-error" style="margin-top:8px">End time must be after start time.</p>');
          const addons = [...f.querySelectorAll('[name="addons"]:checked')].length;
          root.querySelector("#pay-btn").textContent = addons ? "Review event package" : "Continue to payment";
          S.update((s) => { s.pkg.space = cur; });
        };
        f.addEventListener("input", refresh);
        f.addEventListener("change", refresh);
        const check = (form, err) => {
          const cur = read();
          const c = S.calc.space(cur);
          if (c.hours <= 0) err(form.end, "End time must be after start time");
          if (cur.guests > c.space.capacity) err(form.guests, `${c.space.name} holds up to ${c.space.capacity} guests`);
        };
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(f, check)) return;
          const cur = read();
          const addons = [...f.querySelectorAll('[name="addons"]:checked')].map((x) => x.value);
          if (addons.length) {
            S.update((s) => { s.pkg.space = cur; s.pkg.include = { equipment: addons.includes("equipment"), catering: addons.includes("catering") }; });
            location.hash = "#/event-package";
            return;
          }
          const c = S.calc.space(cur);
          S.set({ order: {
            kind: "booking", item: c.space.name + " booking", subtitle: `${cur.date} · ${cur.start}–${cur.end}`,
            rows: [["Rental fee", S.money(c.fee)], ["Refundable deposit", S.money(c.deposit)]],
            totalLabel: "Total due", total: c.dueToday, payNow: c.dueToday, date: cur.date,
            detail: `${cur.date.replace(", 2026", "")} · ${cur.start}–${cur.end} · ${cur.guests} guests`,
            status: "Pending staff confirmation", back: "#/book-space"
          } });
          location.hash = "#/checkout";
        });
        root.querySelector("#add-both").addEventListener("click", () => {
          if (!validate(f, check)) return;
          S.update((s) => { s.pkg.space = read(); s.pkg.include = { equipment: true, catering: true }; });
          location.hash = "#/event-package";
        });
        refresh();
      }
    };
  });

  /* ---------------- S06 ---------------- */
  BCS.route("/equipment", "S06", () => {
    const eq = JSON.parse(JSON.stringify(S.get().pkg.equipment));
    return {
      title: "Equipment rental",
      html: `
        ${pageHeader([["Home", "#/"], ["Services", "#/services"], ["Equipment rental", ""]], "Equipment rental",
          "Rent what you need for your event. Pick up at our building or have staff deliver within 10 miles.")}
        <section class="section"><div class="container layout-main-side" style="grid-template-columns:700px 1fr">
          <div class="grid grid-2" style="gap:20px">
            ${D.equipment.map((it) => `
              <article class="card item-card">
                <div class="img-ph" role="img" aria-label="${esc(it.name)} (placeholder image)">${icon(it.icon)}</div>
                <h2 class="name" id="eq-${it.id}">${esc(it.name)}</h2>
                <span class="price">$${it.price % 1 ? it.price.toFixed(2) : it.price} / day</span>
                <div class="row">
                  <div class="qty" role="group" aria-labelledby="eq-${it.id}">
                    <button type="button" data-dec="${it.id}" aria-label="Remove one ${esc(it.unit)}">–</button>
                    <output data-q="${it.id}" aria-live="polite">${eq.qty[it.id] || 0}</output>
                    <button type="button" data-inc="${it.id}" aria-label="Add one ${esc(it.unit)}">+</button>
                  </div>
                  <span class="small muted" data-st="${it.id}"></span>
                </div>
              </article>`).join("")}
          </div>
          <aside class="card stack sticky-side" aria-labelledby="rent-h">
            <h2 id="rent-h">Your rental</h2>
            ${field({ label: "Rental dates", name: "period", type: "select", value: eq.period, options: D.rentalPeriods.map((p, i) => ({ value: i, label: p.label })) })}
            <div id="rent-lines"></div>
            <fieldset class="choice-group">
              <legend>Pickup or delivery</legend>
              <div class="choice-row" style="flex-direction:column;gap:10px">
                ${choice("radio", "delivery", "Pick up at our building", "no", !eq.delivery)}
                ${choice("radio", "delivery", "Delivery (+$40)", "yes", eq.delivery)}
              </div>
            </fieldset>
            <p class="small muted">Late returns are $10 per item per day.</p>
            <p class="field-error" id="rent-err" hidden role="alert">Add at least one item first.</p>
            <button class="btn btn-primary btn-block" type="button" id="rent-btn">Rent equipment</button>
            <button class="btn btn-secondary btn-block" type="button" id="pkg-btn">Add to event package</button>
          </aside>
        </div></section>`,
      init(root) {
        const refresh = () => {
          const c = S.calc.equipment(eq);
          D.equipment.forEach((it) => {
            root.querySelector(`[data-q="${it.id}"]`).textContent = eq.qty[it.id] || 0;
            const stEl = root.querySelector(`[data-st="${it.id}"]`); stEl.textContent = eq.qty[it.id] ? "In your rental" : "Available"; stEl.style.color = eq.qty[it.id] ? "var(--teal-700)" : "";
          });
          root.querySelector("#rent-lines").innerHTML = c.lines.length
            ? lines(c.lines.map((l) => [l.label, S.money(l.amount)]).concat(c.delivery ? [["Delivery", S.money(c.delivery)]] : []), ["Subtotal", S.money(c.subtotal)])
            : '<p class="muted small">No items yet. Use + to add equipment.</p>';
          root.querySelector("#rent-err").hidden = true;
          S.update((s) => { s.pkg.equipment = JSON.parse(JSON.stringify(eq)); });
        };
        root.addEventListener("click", (e) => {
          const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
          if (inc) { eq.qty[inc.dataset.inc] = Math.min(250, (eq.qty[inc.dataset.inc] || 0) + 1); refresh(); }
          if (dec) { eq.qty[dec.dataset.dec] = Math.max(0, (eq.qty[dec.dataset.dec] || 0) - 1); refresh(); }
        });
        root.querySelector('[name="period"]').addEventListener("change", (e) => { eq.period = +e.target.value; refresh(); });
        root.querySelectorAll('[name="delivery"]').forEach((r) => r.addEventListener("change", (e) => { eq.delivery = e.target.value === "yes"; refresh(); }));
        const needItems = () => {
          if (S.calc.equipment(eq).lines.length) return true;
          const err = root.querySelector("#rent-err"); err.hidden = false; root.querySelector("[data-inc]").focus(); return false;
        };
        root.querySelector("#rent-btn").addEventListener("click", () => {
          if (!needItems()) return;
          const c = S.calc.equipment(eq);
          S.set({ order: {
            kind: "equipment", item: "Equipment rental", subtitle: c.period.label + (eq.delivery ? " · Delivery" : " · Pickup"),
            rows: c.lines.map((l) => [l.label, S.money(l.amount)]).concat(c.delivery ? [["Delivery", S.money(c.delivery)]] : []),
            totalLabel: "Total due", total: c.subtotal, payNow: c.subtotal, date: c.period.label,
            detail: c.lines.map((l) => l.label).join(" · "), status: "Pending staff confirmation", back: "#/equipment"
          } });
          location.hash = "#/checkout";
        });
        root.querySelector("#pkg-btn").addEventListener("click", () => {
          if (!needItems()) return;
          S.update((s) => { s.pkg.include.equipment = true; });
          location.hash = "#/event-package";
        });
        refresh();
      }
    };
  });

  /* ---------------- S07 ---------------- */
  BCS.route("/catering", "S07", () => {
    const c0 = Object.assign({}, S.get().pkg.catering);
    return {
      title: "Catering",
      html: `
        ${pageHeader([["Home", "#/"], ["Services", "#/services"], ["Catering", ""]], "Catering",
          "Menus prepared in our kitchen for any gathering. Prices are per guest; staff confirm your quote.")}
        <section class="section"><div class="container stack">
          <h2 class="h3">Menu packages</h2>
          <div class="grid grid-4" id="menus" role="radiogroup" aria-label="Menu packages">
            ${D.menus.map((m) => `
              <article class="card menu-card" data-menu="${m.id}">
                <div class="img-ph" role="img" aria-label="${esc(m.name)} (placeholder image)">${icon("utensils")}</div>
                <h3 class="name">${esc(m.name)}</h3>
                <span class="price" style="color:var(--orange-500);font-weight:600">$${m.price} / guest</span>
                <p class="small muted">${esc(m.desc)}</p>
                <div class="pill-row">${m.diet.map((d) => `<span class="pill pill-teal">${esc(d)}</span>`).join("")}</div>
                <button type="button" class="btn btn-secondary btn-sm select-btn" role="radio" data-pick="${m.id}" aria-label="Select ${esc(m.name)}">Select</button>
              </article>`).join("")}
          </div>
          <form class="card stack" id="quote-form" novalidate aria-labelledby="q-h">
            <h2 id="q-h">Request a quote</h2>
            <div class="error-summary"></div>
            <div style="display:grid;grid-template-columns:1fr 300px;gap:32px;align-items:start" class="quote-grid">
              <div class="stack" style="gap:18px">
                <div class="form-grid">
                  ${field({ label: "Event date", name: "date", type: "select", value: c0.date, options: D.eventDates, required: true })}
                  ${field({ label: "Number of guests", name: "guests", type: "number", value: c0.guests, required: true, rule: "positive", attrs: 'min="1" max="500" inputmode="numeric"' })}
                  ${field({ label: "Menu", name: "menu", type: "select", value: c0.menu, options: D.menus.map((m) => ({ value: m.id, label: m.name })) })}
                  ${field({ label: "Serving time", name: "time", type: "select", value: c0.time, options: D.serveTimes })}
                </div>
                ${field({ label: "Dietary needs or allergies", name: "diet", type: "textarea", value: c0.diet, placeholder: "e.g. 10 vegan meals, 4 gluten-free" })}
              </div>
              <div class="stack">
                <div id="quote-lines"></div>
                <button class="btn btn-primary btn-block" type="submit">Request catering</button>
                <button class="btn btn-secondary btn-block" type="button" id="cat-pkg">Add to event package</button>
              </div>
            </div>
          </form>
        </div></section>
        <style>@media (max-width:960px){.quote-grid{grid-template-columns:1fr !important}}</style>`,
      init(root) {
        const f = root.querySelector("#quote-form");
        const read = () => { const d = formData(f); return { menu: d.menu, guests: Number(d.guests) || 0, date: d.date, time: d.time, diet: d.diet }; };
        const refresh = () => {
          const cur = read();
          const c = S.calc.catering(cur);
          root.querySelectorAll(".menu-card").forEach((card) => {
            const on = card.dataset.menu === cur.menu;
            card.classList.toggle("selected", on);
            const b = card.querySelector("[data-pick]");
            b.setAttribute("aria-checked", String(on));
            b.textContent = on ? "Selected" : "Select";
            b.className = "btn btn-sm select-btn " + (on ? "btn-primary" : "btn-secondary");
          });
          root.querySelector("#quote-lines").innerHTML = lines([
            [`${c.menu.name} × ${c.guests}`, S.money(c.food)], ["Service staff", S.money(c.staff)]
          ], ["Estimated total", S.money(c.total)]);
          S.update((s) => { s.pkg.catering = cur; });
        };
        root.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { f.menu.value = b.dataset.pick; refresh(); }));
        f.addEventListener("input", refresh);
        f.addEventListener("change", refresh);
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(f)) return;
          const cur = read();
          const c = S.calc.catering(cur);
          S.set({ order: {
            kind: "catering", item: "Catering: " + c.menu.name, subtitle: `${cur.date} · ${cur.time} · ${c.guests} guests`,
            rows: [[`${c.menu.name} × ${c.guests}`, S.money(c.food)], ["Service staff", S.money(c.staff)]],
            totalLabel: "Total due", total: c.total, payNow: c.total, date: cur.date,
            detail: `${cur.date.replace(", 2026", "")} · ${cur.time} · ${c.guests} guests`, status: "Quote pending staff confirmation", back: "#/catering"
          } });
          location.hash = "#/checkout";
        });
        root.querySelector("#cat-pkg").addEventListener("click", () => {
          if (!validate(f)) return;
          S.update((s) => { s.pkg.include.catering = true; });
          location.hash = "#/event-package";
        });
        refresh();
      }
    };
  });

  /* ---------------- S08 ---------------- */
  BCS.route("/event-package", "S08", () => {
    const pkg = S.get().pkg;
    const t = S.calc.package(pkg);
    const sp = pkg.space;
    const part = (key, ic, title, desc, amount, href, included) => included ? `
      <article class="card part">
        ${badge(ic)}
        <div class="grow"><b>${title}</b><span class="small muted">${esc(desc)}</span></div>
        <div class="price">${S.money(amount)}
          <span style="display:flex;gap:12px">
            <a class="link" href="${href}" aria-label="Change ${title}">Change</a>
            ${key !== "space" ? `<button type="button" class="link link-teal" data-remove="${key}" aria-label="Remove ${title}">Remove</button>` : ""}
          </span>
        </div>
      </article>` : `
      <article class="card part empty">
        ${badge(ic)}
        <div class="grow"><b>${title}</b><span class="small muted">Not in this package</span></div>
        <button type="button" class="btn btn-secondary btn-sm" data-add="${key}">Add ${title.toLowerCase()}</button>
      </article>`;
    const eqDesc = t.e.lines.map((l) => l.label.replace("folding ", "").replace("1 sound system", "sound system").replace("table linens", "linens")).join(" · ") || "No items selected";
    const rows = [["Space", S.money(t.s.fee)]];
    if (pkg.include.equipment) rows.push(["Equipment", S.money(t.eAmt)]);
    if (pkg.include.catering) rows.push(["Catering", S.money(t.cAmt)]);
    if (t.discount) rows.push(["Package discount (5%)", "–" + S.money(t.discount), "discount"]);
    rows.push(["Refundable deposit", S.money(t.s.deposit)]);
    return {
      title: "Event package",
      html: `
        ${pageHeader([["Home", "#/"], ["Services", "#/services"], ["Event package", ""]], "Build your event package",
          "Combine a space, equipment, and catering into one booking and one payment. Packages save 5%.")}
        <section class="section"><div class="container stack">
          ${steps(["Space", "Equipment", "Catering", "Review"], 3)}
          <div class="layout-main-side">
            <div class="stack" style="gap:16px">
              ${part("space", "building", "Space", `${t.s.space.name} · ${sp.date} · ${sp.start.replace(" PM", "").replace(" AM", "")}–${sp.end}`, t.s.fee, "#/event-spaces", true)}
              ${part("equipment", "box", "Equipment", eqDesc, t.eAmt, "#/equipment", pkg.include.equipment)}
              ${part("catering", "utensils", "Catering", `${t.c.menu.name} for ${t.c.guests} guests · service staff`, t.cAmt, "#/catering", pkg.include.catering)}
              ${t.partsCount < 2 ? '<p class="small muted">Add equipment or catering to get the 5% package discount.</p>' : ""}
            </div>
            <aside class="card stack sticky-side" aria-labelledby="pt-h">
              <h2 id="pt-h">Package total</h2>
              ${lines(rows, ["Total", S.money(t.total)])}
              <p class="small muted">Pay a 25% deposit today (${S.money(t.depositToday)}). The rest is due 7 days before your event.</p>
              <button class="btn btn-primary btn-block" type="button" id="pkg-pay">Continue to payment</button>
            </aside>
          </div>
        </div></section>`,
      init(root) {
        root.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => {
          S.update((s) => { s.pkg.include[b.dataset.remove] = false; }); BCS.render();
        }));
        root.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
          S.update((s) => { s.pkg.include[b.dataset.add] = true; }); BCS.render();
        }));
        root.querySelector("#pkg-pay").addEventListener("click", () => {
          const r = rows.map(([l, v]) => [l, v]);
          r.push(["Package total", S.money(t.total)]);
          S.set({ order: {
            kind: "package", item: "Event package: " + t.s.space.name, subtitle: `${sp.date} · ${sp.start}–${sp.end}`,
            rows: r, totalLabel: "Deposit due today (25%)", total: t.depositToday, payNow: t.depositToday, date: sp.date,
            detail: `${sp.date.replace(", 2026", "")} · ${sp.start}–${sp.end} · ${sp.guests} guests`,
            status: "Pending staff confirmation", back: "#/event-package"
          } });
          location.hash = "#/checkout";
        });
      }
    };
  });
})();
