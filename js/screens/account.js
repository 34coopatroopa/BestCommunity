/* WP3 — S02 Log In (4:225), S03 Create Account (4:283), S20 My Dashboard (9:636)
   MOCK: there is no real authentication. Passwords are checked for length only and never stored. */
(function () {
  const { esc, field, choice, chips, lines, demoNote, validate, formData, toast, icon } = BCS.ui;
  const S = BCS.store;
  const D = BCS.data;

  BCS.route("/login", "S02", () => ({
    title: "Log in",
    html: `
      <section class="auth-wrap"><div class="container" style="display:flex;justify-content:center">
        <form class="card auth-card" novalidate id="login-form" aria-labelledby="login-h">
          <div class="stack-sm" style="gap:8px">
            <h1 id="login-h">Welcome back</h1>
            <p class="muted">Log in to manage bookings, classes, rides, and volunteer shifts.</p>
          </div>
          <div class="error-summary"></div>
          ${field({ label: "Email", name: "email", type: "email", placeholder: "you@example.com", required: true, rule: "email", attrs: 'autocomplete="username"' })}
          ${field({ label: "Password", name: "password", type: "password", placeholder: "••••••••", required: true, rule: "password", attrs: 'autocomplete="current-password"' })}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
            ${choice("checkbox", "remember", "Remember me", "yes", false)}
            <button type="button" class="link link-teal" id="forgot">Forgot password?</button>
          </div>
          <p class="small muted" id="forgot-msg" hidden role="status">Password reset isn’t part of this prototype. In the real site you’d get a reset link by email.</p>
          <button class="btn btn-primary btn-block" type="submit">Log in</button>
          ${demoNote("any email and any 8+ character password logs you in as the demo user. Don’t use a real password.")}
          <div class="or-divider">New here?</div>
          <a class="btn btn-secondary btn-block" href="#/register">Create an account</a>
          <p class="small muted" style="text-align:center">You can browse services and donate without an account.</p>
        </form>
      </div></section>`,
    init(root) {
      root.querySelector("#forgot").addEventListener("click", () => { root.querySelector("#forgot-msg").hidden = false; });
      root.querySelector("#login-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        if (!validate(f)) return;
        const email = f.email.value.trim();
        const isDemo = email.toLowerCase() === D.demoUser.email;
        const first = isDemo ? D.demoUser.first : email.split("@")[0].replace(/[^a-z]/gi, " ").trim().split(" ")[0] || "Neighbor";
        S.set({ user: Object.assign({}, D.demoUser, { email, first: first.charAt(0).toUpperCase() + first.slice(1), demo: true }) });
        toast("Logged in (demo).");
        location.hash = "#/dashboard";
      });
    }
  }));

  BCS.route("/register", "S03", () => ({
    title: "Create account",
    html: `
      <section class="auth-wrap"><div class="container" style="display:flex;justify-content:center">
        <form class="card auth-card wide" novalidate id="reg-form" aria-labelledby="reg-h">
          <div class="stack-sm" style="gap:8px">
            <h1 id="reg-h">Create your account</h1>
            <p class="muted">One account for booking services, volunteering, and tracking donations.</p>
          </div>
          <div class="error-summary"></div>
          <div class="form-grid">
            ${field({ label: "First name", name: "first", placeholder: "Maria", required: true, attrs: 'autocomplete="given-name"' })}
            ${field({ label: "Last name", name: "last", placeholder: "Lopez", required: true, attrs: 'autocomplete="family-name"' })}
            ${field({ label: "Email", name: "email", type: "email", placeholder: "maria@example.com", required: true, rule: "email", attrs: 'autocomplete="email"' })}
            ${field({ label: "Phone", name: "phone", type: "tel", placeholder: "(515) 555-0100", rule: "phone", attrs: 'autocomplete="tel"' })}
            ${field({ label: "Password", name: "password", type: "password", placeholder: "At least 8 characters", required: true, rule: "password", attrs: 'autocomplete="new-password"' })}
            ${field({ label: "Confirm password", name: "confirm", type: "password", placeholder: "••••••••", required: true, attrs: 'autocomplete="new-password"' })}
          </div>
          ${BCS.ui.choiceGroup("I want to (choose any)", "checkbox", "roles", [["Use services", "Client", true], ["Volunteer", "Volunteer applicant"], ["Donate", "Donor"]])}
          ${choice("checkbox", "terms", "I agree to the terms and privacy policy", "yes", false, 'required data-msg="You need to agree before creating an account"')}
          <button class="btn btn-primary btn-block" type="submit">Create account</button>
          ${demoNote("the account is saved only in this browser. The password is checked, then thrown away.")}
          <p class="small muted" style="text-align:center">Already have an account? <a class="link link-teal" href="#/login">Log in</a></p>
        </form>
      </div></section>`,
    init(root) {
      root.querySelector("#reg-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        const ok = validate(f, (form, err) => {
          if (form.password.value && form.confirm.value && form.password.value !== form.confirm.value) err(form.confirm, "Passwords don’t match");
        });
        if (!ok) return;
        const d = formData(f);
        const roles = [].concat(d.roles || []);
        S.update((s) => {
          s.user = { first: d.first.trim(), last: d.last.trim(), email: d.email.trim(), phone: d.phone || "", roles: roles.length ? roles : ["Client"], demo: false };
          s.submissions = []; s.payments = []; s.volunteer = null;
        });
        toast("Account created (demo).");
        location.hash = "#/dashboard";
      });
    }
  }));

  const TABS = [["Overview", "all"], ["Bookings", "booking"], ["Classes", "class"], ["Rides & care", "ride care"], ["Payments", "payments"], ["Profile", "profile"]];
  const toneCls = { teal: "pill-teal", orange: "pill-orange", grey: "pill-grey" };

  BCS.route("/dashboard", "S20", (params) => {
    const st = S.get();
    const user = st.user || D.demoUser;
    const showDemo = !st.user || st.user.demo;
    const items = st.submissions.concat(showDemo ? D.demoUpcoming : []);
    const pays = st.payments.concat(showDemo ? D.demoPayments : []);
    let volunteer = st.volunteer || (showDemo ? "Background check in progress" : null);
    const roles = (user.roles || []).slice();
    if (st.volunteer && !roles.includes("Volunteer applicant")) roles.push("Volunteer applicant");
    const tab = TABS.some(([, v]) => v === params.tab) ? params.tab : "all";

    const itemRow = (it) => `
      <li class="dash-item" data-kind="${it.kind}">
        ${BCS.ui.badge({ ride: "bus", class: "palette", booking: "building", care: "heart", donation: "gift", equipment: "box", catering: "utensils", package: "layers", volunteer: "users", message: "mail" }[it.kind] || "calendar")}
        <div class="grow"><b>${esc(it.title)}</b><span class="small muted">${esc(it.detail)}${it.ref ? " · Ref " + esc(it.ref) : ""}</span></div>
        <span class="pill ${toneCls[it.tone] || "pill-orange"}">${esc(it.status)}</span>
      </li>`;

    return {
      title: "My Dashboard",
      html: `
        <section class="dash-head"><div class="container">
          <div class="grow">
            <p class="muted small">My Dashboard</p>
            <h1 tabindex="-1">Hi, ${esc(user.first)}</h1>
            <p class="muted">${esc(roles.join(" · "))}</p>
          </div>
          <div class="btn-row">
            <a class="btn btn-primary" href="#/services">Book a new service</a>
            <button class="btn btn-secondary" type="button" id="logout">Log out</button>
          </div>
        </div></section>
        <section class="section" style="padding-top:32px">
          <div class="container stack">
            ${!st.user ? demoNote("you’re viewing the sample dashboard for “Maria”. Log in or create an account to see your own.") : ""}
            <div class="tabs" role="tablist" aria-label="Dashboard sections">
              ${TABS.map(([l, v]) => `<button type="button" role="tab" id="tab-${v.split(" ")[0]}" aria-selected="${v === tab}" aria-controls="dash-panel" data-tab="${v}" tabindex="${v === tab ? 0 : -1}">${l}</button>`).join("")}
            </div>
            <div id="dash-panel" role="tabpanel" aria-labelledby="tab-${tab.split(" ")[0]}">
              <div class="layout-main-side" data-panel="items">
                <div class="card">
                  <h2 id="up-h">Upcoming</h2>
                  <ul style="list-style:none;padding:0;margin:8px 0 0" id="items">${items.map(itemRow).join("")}</ul>
                  <div class="empty-state" id="items-empty" hidden>
                    ${BCS.ui.badge("calendar")}
                    <b>Nothing here yet</b>
                    <span class="small">When you book a space, register for a class, or request a ride or care, it shows up here.</span>
                    <a class="btn btn-secondary btn-sm" href="#/services">Browse services</a>
                  </div>
                </div>
                <div class="stack">
                  <div class="card">
                    <h2>Payments &amp; donations</h2>
                    <div style="margin-top:16px">${pays.length
                      ? lines(pays.slice(0, 3).map((p) => [p.date + " · " + p.label, S.money(p.amount)]))
                      : '<p class="muted small">No payments yet.</p>'}</div>
                    ${pays.length ? '<button type="button" class="link" style="margin-top:14px" data-tab="payments">View all receipts →</button>' : ""}
                  </div>
                  <div class="card stack-sm">
                    <h2>Volunteer status</h2>
                    ${volunteer
                      ? `<span class="pill pill-orange" style="align-self:flex-start">${esc(volunteer)}</span><p class="small muted">Once approved, you can sign up for driver shifts here.</p>`
                      : '<p class="small muted">You haven’t applied to volunteer yet.</p>'}
                    <a class="link" href="#/volunteer">View volunteer roles →</a>
                  </div>
                </div>
              </div>
              <div class="card" data-panel="payments" hidden>
                <h2>All payments &amp; donations</h2>
                <div style="margin-top:16px">${pays.length
                  ? lines(pays.map((p) => [p.date + " · " + p.label, S.money(p.amount)]), ["Total", S.money(pays.reduce((a, p) => a + p.amount, 0))])
                  : '<div class="empty-state"><b>No payments yet</b><span class="small">Receipts appear here after checkout.</span></div>'}</div>
                ${demoNote("receipts are sample data. No money has moved.")}
              </div>
              <div class="card" data-panel="profile" hidden>
                <h2>Profile</h2>
                <div style="margin-top:16px;max-width:520px">${lines([["Name", user.first + " " + (user.last || "")], ["Email", user.email], ["Phone", user.phone || "—"], ["Account type", roles.join(", ")]])}</div>
                ${demoNote("editing your profile isn’t part of this prototype.")}
              </div>
            </div>
          </div>
        </section>`,
      init(root) {
        root.querySelector("#logout").addEventListener("click", () => {
          S.set({ user: null });
          toast("Logged out.");
          location.hash = "#/";
        });
        const tabs = [...root.querySelectorAll('[role="tab"]')];
        const show = (v) => {
          tabs.forEach((t) => { const on = t.dataset.tab === v; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
          const panel = root.querySelector("#dash-panel");
          panel.setAttribute("aria-labelledby", "tab-" + v.split(" ")[0]);
          root.querySelector('[data-panel="items"]').hidden = v === "payments" || v === "profile";
          root.querySelector('[data-panel="payments"]').hidden = v !== "payments";
          root.querySelector('[data-panel="profile"]').hidden = v !== "profile";
          let n = 0;
          root.querySelectorAll("#items > li").forEach((li) => {
            const on = v === "all" || v.split(" ").includes(li.dataset.kind) ||
              (v === "booking" && ["equipment", "catering", "package"].includes(li.dataset.kind));
            li.hidden = !on; if (on) n++;
          });
          root.querySelector("#items-empty").hidden = n > 0;
          root.querySelector("#up-h").textContent = v === "all" ? "Upcoming" : tabs.find((t) => t.dataset.tab === v).textContent;
        };
        root.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));
        root.querySelector('[role="tablist"]').addEventListener("keydown", (e) => {
          const i = tabs.indexOf(document.activeElement);
          if (i < 0 || !["ArrowRight", "ArrowLeft"].includes(e.key)) return;
          const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
          n.focus(); show(n.dataset.tab);
        });
        show(tab);
      }
    };
  });
})();
