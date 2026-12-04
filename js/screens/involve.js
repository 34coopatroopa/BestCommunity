/* WP9 — S15 Volunteer Opportunities (7:763), S16 Volunteer Application (8:482), S17 Donate (8:638) */
(function () {
  const { esc, icon, badge, pageHeader, field, choice, choiceGroup, chips, lines, steps, demoNote, validate, formData } = BCS.ui;
  const S = BCS.store;
  const D = BCS.data;

  BCS.route("/volunteer", "S15", () => ({
    title: "Volunteer",
    html: `
      ${pageHeader([["Home", "#/"], ["Volunteer", ""]], "Volunteer with us",
        "Volunteers teach our classes, drive our riders, visit neighbors at home, and help at events. Give a few hours a month or more.")}
      <section class="section"><div class="container stack">
        <div class="grid grid-3">
          ${[["140", "active volunteers"], ["6,200", "hours given last year"], ["4", "ways to help"]]
            .map(([n, l]) => `<div class="card stat"><b>${n}</b><span class="muted">${l}</span></div>`).join("")}
        </div>
        <h2 class="h3">Open roles</h2>
        <div class="grid grid-4">
          ${D.roles.map((r) => `
            <article class="card stack-sm">
              ${badge(r.icon)}
              <h3 style="font-size:18px">${esc(r.name)}</h3>
              <p class="small muted">${esc(r.desc)}</p>
              <span class="pill pill-orange" style="align-self:flex-start">${esc(r.time)}</span>
              <p class="tiny muted" style="display:flex;gap:6px;align-items:center">${icon("check", "icon-inline")}${esc(r.req)}</p>
            </article>`).join("")}
        </div>
        <div class="card stack">
          <h2>How to get started</h2>
          <ol class="grid grid-4" style="list-style:none;padding:0;margin:0">
            ${["Apply online (10 minutes).", "Pass a background check for driving, care, or teaching roles.", "Attend a 1-hour orientation.", "Log in and sign up for shifts."]
              .map((t, i) => `<li style="display:flex;gap:12px;align-items:flex-start"><span class="num">${i + 1}</span><span class="small">${t}</span></li>`).join("")}
          </ol>
          <div class="btn-row">
            <a class="btn btn-primary" href="#/volunteer/apply">Apply to volunteer</a>
            <a class="btn btn-secondary" href="#/login">Already approved? Log in for shifts</a>
          </div>
        </div>
      </div></section>`
  }));

  BCS.route("/volunteer/apply", "S16", () => {
    const user = S.get().user;
    return {
      title: "Volunteer application",
      html: `
        ${pageHeader([["Home", "#/"], ["Volunteer", "#/volunteer"], ["Apply", ""]], "Volunteer application",
          "About 10 minutes. We review applications within one week.")}
        <section class="section"><div class="container stack">
          <div id="app-steps">${steps(["About you", "Interests", "Availability", "Background check"], 0)}</div>
          <div class="layout-main-side">
            <form class="card form-card stack" id="vol-form" novalidate aria-labelledby="ay-h">
              <h2 id="ay-h">About you</h2>
              <div class="error-summary"></div>
              <div class="form-grid">
                ${field({ label: "First name", name: "first", value: user ? user.first : "", placeholder: "James", required: true, attrs: 'autocomplete="given-name"' })}
                ${field({ label: "Last name", name: "last", value: user ? user.last || "" : "", placeholder: "Carter", required: true, attrs: 'autocomplete="family-name"' })}
                ${field({ label: "Email", name: "email", type: "email", value: user ? user.email : "", placeholder: "james@example.com", required: true, rule: "email", attrs: 'autocomplete="email"' })}
                ${field({ label: "Phone", name: "phone", type: "tel", value: user ? user.phone || "" : "", placeholder: "(515) 555-0123", required: true, rule: "phone", attrs: 'autocomplete="tel"' })}
                ${field({ label: "Home address", name: "address", placeholder: "88 Pine Street", required: true, cls: "span-all", attrs: 'autocomplete="street-address"' })}
              </div>
              <div data-step="1">${choiceGroup("Roles you are interested in", "checkbox", "roles", D.roles.map((r) => [r.name, r.id]), { required: true, message: "Choose at least one role" })}</div>
              <div data-step="2">${chips("Days you are available", "checkbox", "days", D.days, { required: true, message: "Choose at least one day" })}</div>
              <div class="form-grid">
                ${field({ label: "Languages spoken", name: "langs", placeholder: "English, Spanish" })}
                ${field({ label: "Driver’s license number (drivers only)", name: "license", placeholder: "Leave blank in this demo", hint: "Not collected in this prototype.", attrs: "disabled" })}
              </div>
              ${field({ label: "Skills or experience", name: "skills", type: "textarea", placeholder: "Tell us anything that will help us match you" })}
              <div data-step="3">${choice("checkbox", "consent", "I agree to a background check (required for drivers, caregivers, and instructors)", "yes", false, 'data-msg="Background-check consent is required"')}</div>
              ${demoNote("no application is sent and no background check is run.")}
              <button class="btn btn-primary" type="submit" style="align-self:flex-start">Submit application</button>
            </form>
            <aside class="card stack sticky-side" aria-labelledby="ask-h">
              <h2 id="ask-h">What we ask of volunteers</h2>
              <ul class="check-list">
                ${["Be 16 or older (18+ for driving and care)", "Give at least 4 hours a month", "Complete a 1-hour orientation", "Keep client information private"]
                  .map((t) => `<li>${icon("check")}${t}</li>`).join("")}
              </ul>
            </aside>
          </div>
        </div></section>`,
      init(root) {
        const f = root.querySelector("#vol-form");
        // Progress indicator follows how far down the form the user has filled in
        const progress = () => {
          const d = formData(f);
          let cur = 0;
          if (d.first && d.last && d.email && d.phone && d.address) cur = 1;
          if (cur === 1 && d.roles) cur = 2;
          if (cur === 2 && d.days) cur = 3;
          if (cur === 3 && d.consent) cur = 4;
          root.querySelector("#app-steps").innerHTML = BCS.ui.steps(["About you", "Interests", "Availability", "Background check"], Math.min(cur, 3) + (cur === 4 ? 1 : 0));
        };
        f.addEventListener("change", progress);
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          const ok = validate(f, (form, err) => {
            const roles = [...form.querySelectorAll('[name="roles"]:checked')].map((x) => x.value);
            const needsCheck = roles.some((r) => r !== "events");
            if (needsCheck && !form.consent.checked) err(form.consent, "Required for drivers, caregivers, and instructors");
          });
          if (!ok) return;
          const d = formData(f);
          const roles = [].concat(d.roles).map((id) => D.roles.find((r) => r.id === id).name);
          const needsCheck = [].concat(d.roles).some((r) => r !== "events");
          S.update((s) => { s.volunteer = needsCheck ? "Background check in progress" : "Application received"; });
          S.confirm({ kind: "volunteer", item: "Volunteer application", date: "Review within 1 week",
            detail: roles.join(", ") + " · " + [].concat(d.days).join(", "), email: d.email.trim(),
            status: needsCheck ? "Background check in progress" : "Under review", paid: false, amount: 0 });
        });
      }
    };
  });

  BCS.route("/donate", "S17", () => {
    const user = S.get().user;
    return {
      title: "Donate",
      html: `
        ${pageHeader([["Home", "#/"], ["Donate", ""]], "Support your neighbors",
          "Donations fund free classes, reduced-fare rides, and home care for people who can’t afford a fee. You can give in your name or anonymously.")}
        <section class="section"><div class="container layout-main-side">
          <form class="card form-card stack" id="don-form" novalidate aria-labelledby="gift-h">
            <h2 id="gift-h">Make a gift</h2>
            <div class="error-summary"></div>
            <fieldset class="choice-group"><legend class="sr-only">How often</legend>
              <div class="segmented">
                <label><input type="radio" name="freq" value="once" checked><span>One time</span></label>
                <label><input type="radio" name="freq" value="monthly"><span>Monthly</span></label>
              </div>
            </fieldset>
            ${chips("Amount", "radio", "amount", D.amounts.map((a) => ["$" + a, String(a), a === 50]).concat([["Other", "other"]]), { large: true })}
            <div id="other-wrap" hidden>
              ${field({ label: "Other amount (USD)", name: "other", type: "number", placeholder: "e.g. 35", rule: "positive", attrs: 'min="1" step="1" inputmode="numeric"' })}
            </div>
            ${field({ label: "Where should your gift go?", name: "designation", type: "select", value: D.designations[0], options: D.designations })}
            <div class="form-grid">
              ${field({ label: "Full name", name: "name", value: user ? (user.first + " " + (user.last || "")).trim() : "", placeholder: "James Carter", required: true, attrs: 'autocomplete="name"' })}
              ${field({ label: "Email for receipt", name: "email", type: "email", value: user ? user.email : "", placeholder: "james@example.com", required: true, rule: "email", attrs: 'autocomplete="email"' })}
            </div>
            <div class="stack-sm">
              ${choice("checkbox", "anon", "Give anonymously (your name is never shown or shared)", "yes", false)}
              ${choice("checkbox", "wall", "List my name on the donor wall", "yes", false)}
            </div>
            <button class="btn btn-primary btn-block" type="submit" id="don-btn">Donate $50</button>
            <p class="small muted">Best Community Service is a registered non-profit. Gifts may be tax-deductible.</p>
          </form>
          <div class="stack sticky-side">
            <aside class="card stack" aria-labelledby="imp-h">
              <h2 id="imp-h">What your gift does</h2>
              ${[["$25", "pays for 10 reduced-fare rides"], ["$50", "covers supplies for a painting class"], ["$100", "funds 7 free home care visits"]]
                .map(([a, t]) => `<div style="display:flex;gap:14px;align-items:center"><span class="date-badge" style="width:64px;height:44px;font-size:16px">${a}</span><span class="small">${t}</span></div>`).join("")}
            </aside>
            <aside class="card stack-sm" aria-labelledby="ik-h">
              <h2 id="ik-h" style="font-size:18px">Donating items?</h2>
              <p class="small muted">We welcome art supplies, folding chairs, and non-perishable food. Drop off Mon–Sat, 9 AM – 5 PM.</p>
            </aside>
          </div>
        </div></section>`,
      init(root) {
        const f = root.querySelector("#don-form");
        const amount = () => {
          const v = f.querySelector('[name="amount"]:checked').value;
          return v === "other" ? Number(f.other.value) || 0 : Number(v);
        };
        const sync = () => {
          const other = f.querySelector('[name="amount"]:checked').value === "other";
          root.querySelector("#other-wrap").hidden = !other;
          f.other.required = other;
          const a = amount();
          const monthly = f.querySelector('[name="freq"]:checked').value === "monthly";
          root.querySelector("#don-btn").textContent = a > 0 ? `Donate ${S.moneyShort(a)}${monthly ? " monthly" : ""}` : "Donate";
          // anonymous and donor wall can't both be on
          f.wall.disabled = f.anon.checked;
          if (f.anon.checked) f.wall.checked = false;
        };
        f.addEventListener("input", sync);
        f.addEventListener("change", (e) => {
          sync();
          if (e.target.name === "amount" && e.target.value === "other") f.other.focus();
        });
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(f)) return;
          const a = amount();
          const d = formData(f);
          const monthly = d.freq === "monthly";
          const label = `${monthly ? "Monthly" : "One-time"} donation`;
          S.set({ order: {
            kind: "donation", item: label, subtitle: d.designation + (d.anon ? " · Anonymous" : "") + (d.wall ? " · Donor wall" : ""),
            email: d.email.trim(), rows: [["Gift", S.money(a) + (monthly ? " / month" : "")], ["Designation", d.designation]],
            totalLabel: "Total today", total: a, payNow: a, date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
            detail: `${S.money(a)}${monthly ? " monthly" : ""} · ${d.designation}`, status: "Thank you — receipt sent", back: "#/donate"
          } });
          location.hash = "#/checkout";
        });
        sync();
      }
    };
  });
})();
