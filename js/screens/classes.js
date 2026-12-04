/* WP6 — S09 Classes (6:372) and S10 Class Registration (6:579) */
(function () {
  const { esc, icon, pageHeader, field, choice, lines, demoNote, validate, formData } = BCS.ui;
  const S = BCS.store;
  const D = BCS.data;
  const FILTERS = [["All classes", "all"], ["Spanish", "Spanish"], ["Arts & crafts", "Arts & crafts"], ["Painting", "Painting"], ["Free", "free"]];
  const feePill = (c) => c.fee ? `<span class="pill pill-orange">$${c.fee} / session</span>` : '<span class="pill pill-orange">Free</span>';

  BCS.route("/classes", "S09", () => ({
    title: "Classes",
    html: `
      ${pageHeader([["Home", "#/"], ["Services", "#/services"], ["Classes", ""]], "Classes",
        "Small, friendly classes taught by volunteer instructors at our building. Many are free; others cost a few dollars per session for supplies.")}
      <section class="section"><div class="container stack">
        <div class="filters" role="group" aria-label="Filter classes">
          ${FILTERS.map(([l, v], i) => `<button type="button" class="filter-pill" data-filter="${esc(v)}" aria-pressed="${i === 0}">${esc(l)}</button>`).join("")}
        </div>
        <p class="sr-only" aria-live="polite" id="cls-count"></p>
        <div class="grid grid-3" id="cls-grid">
          ${D.classes.map((c) => `
            <article class="card class-card" data-cat="${esc(c.cat)}" data-free="${c.fee === 0}">
              <div class="pill-row"><span class="pill pill-teal">${esc(c.cat)}</span>${feePill(c)}</div>
              <h2>${esc(c.name)}</h2>
              <div class="meta">
                <span>${icon("clock", "icon-inline")}${esc(c.day)}</span>
                <span>${icon("calendar", "icon-inline")}${esc(c.dates)}</span>
                <span>${icon("users", "icon-inline")}Instructor: ${esc(c.instructor)} (volunteer)</span>
              </div>
              ${c.seats > 0
                ? `<span class="seats">${c.seats} seats left</span>
                   <a class="btn btn-primary btn-block" href="#/class-registration?class=${c.id}" aria-label="Register for ${esc(c.name)}">Register</a>`
                : `<span class="seats full">Full · waitlist</span>
                   <a class="btn btn-secondary btn-block" href="#/class-registration?class=${c.id}" aria-label="Join waitlist for ${esc(c.name)}">Join waitlist</a>`}
            </article>`).join("")}
        </div>
        <div class="card empty-state" id="cls-empty" hidden><b>No classes match this filter.</b><button type="button" class="btn btn-secondary btn-sm" data-filter="all">Show all classes</button></div>
      </div></section>`,
    init(root) {
      const apply = (f) => {
        let n = 0;
        root.querySelectorAll("#cls-grid > article").forEach((c) => {
          const on = f === "all" || (f === "free" ? c.dataset.free === "true" : c.dataset.cat === f);
          c.hidden = !on; if (on) n++;
        });
        root.querySelectorAll(".filter-pill").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === f)));
        root.querySelector("#cls-empty").hidden = n > 0;
        root.querySelector("#cls-count").textContent = n + " classes shown";
      };
      root.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => apply(b.dataset.filter)));
    }
  }));

  BCS.route("/class-registration", "S10", (params) => {
    const c = D.classes.find((x) => x.id === params.class) || D.classes.find((x) => x.id === "painting-for-all");
    const waitlist = c.seats === 0;
    const total = c.fee * c.sessions;
    const user = S.get().user;
    const summaryRows = [["Class", c.name], ["Sessions", String(c.sessions)], ["Fee per session", c.fee ? S.money(c.fee) : "Free"], ["Seats left", waitlist ? "0 (waitlist)" : String(c.seats)]];
    return {
      title: "Register for " + c.name,
      html: `
        ${pageHeader([["Home", "#/"], ["Classes", "#/classes"], ["Register", ""]], (waitlist ? "Join the waitlist for " : "Register for ") + c.name,
          `${c.long} · Instructor ${c.instructor} (volunteer)`)}
        <section class="section"><div class="container layout-main-side">
          <form class="card form-card stack" id="reg-form" novalidate aria-labelledby="si-h">
            <h2 id="si-h">Student information</h2>
            <div class="error-summary"></div>
            <div class="form-grid">
              ${field({ label: "First name", name: "first", value: user ? user.first : "", placeholder: "Maria", required: true, attrs: 'autocomplete="given-name"' })}
              ${field({ label: "Last name", name: "last", value: user ? user.last || "" : "", placeholder: "Lopez", required: true, attrs: 'autocomplete="family-name"' })}
              ${field({ label: "Email", name: "email", type: "email", value: user ? user.email : "", placeholder: "maria@example.com", required: true, rule: "email", attrs: 'autocomplete="email"' })}
              ${field({ label: "Phone", name: "phone", type: "tel", value: user ? user.phone || "" : "", placeholder: "(515) 555-0100", rule: "phone", attrs: 'autocomplete="tel"' })}
              ${field({ label: "Age group", name: "age", type: "select", value: "Adult (18+)", options: ["Child (6–12)", "Teen (13–17)", "Adult (18+)", "Senior (65+)"] })}
              ${field({ label: "Experience level", name: "level", type: "select", value: "Beginner", options: ["Beginner", "Some experience", "Advanced"] })}
            </div>
            ${field({ label: "Accessibility needs (optional)", name: "access", type: "textarea", placeholder: "Let the instructor know how to help" })}
            ${c.fee ? BCS.ui.choiceGroup("Supplies", "radio", "supplies", [["Use studio supplies (included in fee)", "studio", true], ["Bring my own supplies", "own"]]) : ""}
          </form>
          <aside class="card stack sticky-side" aria-labelledby="rs-h">
            <h2 id="rs-h">Summary</h2>
            ${lines(summaryRows, ["Total", total ? S.money(total) : "Free"])}
            ${waitlist
              ? `<p class="small muted">This class is full. Join the waitlist and we’ll email you if a seat opens. You won’t pay until then.</p>
                 <button class="btn btn-primary btn-block" type="submit" form="reg-form" data-action="waitlist">Join waitlist</button>`
              : total
                ? `<button class="btn btn-primary btn-block" type="submit" form="reg-form" data-action="pay">Continue to payment</button>
                   <div class="note-box"><b>Can’t pay the fee?</b><span>Request a waiver and register now. No proof needed.</span>
                   <button class="link" type="button" style="align-self:flex-start" data-action="waiver">Request waiver &amp; register</button></div>`
                : `<p class="small muted">This class is free — no payment needed.</p>
                   <button class="btn btn-primary btn-block" type="submit" form="reg-form" data-action="free">Register</button>`}
          </aside>
        </div></section>`,
      init(root) {
        const f = root.querySelector("#reg-form");
        const go = (action) => {
          if (!validate(f)) return;
          const d = formData(f);
          const base = { kind: "class", item: c.name, date: c.dates.split(" · ")[0], detail: c.long, email: d.email.trim() };
          if (action === "pay") {
            S.set({ order: {
              kind: "class", item: c.name + " registration", subtitle: c.long, email: d.email.trim(),
              rows: [["Sessions", String(c.sessions)], ["Fee per session", S.money(c.fee)]],
              totalLabel: "Total due", total, payNow: total, date: c.dates.split(" · ")[0], detail: c.long,
              status: "Registered", back: "#/class-registration?class=" + c.id
            } });
            location.hash = "#/checkout";
          } else if (action === "waiver") {
            S.confirm(Object.assign(base, { status: "Registered · fee waiver requested", paid: false, amount: 0 }));
          } else if (action === "waitlist") {
            S.confirm(Object.assign(base, { status: "On waitlist", paid: false, amount: 0 }));
          } else {
            S.confirm(Object.assign(base, { status: "Registered", paid: false, amount: 0 }));
          }
        };
        let action = null;
        root.querySelectorAll("[data-action]").forEach((b) => b.addEventListener("click", () => { action = b.dataset.action; }));
        f.addEventListener("submit", (e) => { e.preventDefault(); go(action || (waitlist ? "waitlist" : total ? "pay" : "free")); action = null; });
        const w = root.querySelector('[data-action="waiver"]');
        if (w) w.addEventListener("click", () => go("waiver"));
      }
    };
  });
})();
