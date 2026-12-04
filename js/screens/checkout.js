/* WP5 — S18 Checkout & Payment (8:755) and S19 Confirmation (9:572)
   MOCK PAYMENT: card fields are checked for format only, then discarded. Nothing is charged, stored, or sent. */
(function () {
  const { esc, icon, pageHeader, field, choice, lines, steps, demoNote, validate, formData } = BCS.ui;
  const S = BCS.store;

  // ?demo=1 previews S18/S19 with the sample order shown in the Figma frames
  const SAMPLE_ORDER = {
    kind: "booking", item: "Main Hall booking", subtitle: "Sat, Nov 21, 2026 · 4:00–11:00 PM",
    rows: [["Rental fee", "$600.00"], ["Refundable deposit", "$150.00"]], totalLabel: "Total due", total: 750, payNow: 750,
    date: "Sat, Nov 21, 2026", detail: "Sat, Nov 21 · 4:00–11:00 PM · 150 guests", status: "Pending staff confirmation",
    email: "maria@example.com", back: "#/book-space"
  };

  BCS.route("/checkout", "S18", (params) => {
    const st = S.get();
    if (!st.order && params.demo) S.set({ order: SAMPLE_ORDER });
    const o = st.order;
    if (!o) {
      return {
        title: "Checkout",
        html: `
          ${pageHeader([["Home", "#/"], ["Checkout", ""]], "Checkout", "Review your order and pay securely. Free services skip this step.")}
          <section class="section"><div class="container">
            <div class="card empty-state">
              ${BCS.ui.badge("cart")}
              <b>Nothing to pay for yet</b>
              <span class="small">Book a space, rent equipment, register for a class, request a ride, or make a donation, and it will show up here.</span>
              <a class="btn btn-primary btn-sm" href="#/services">Browse services</a>
            </div>
          </div></section>`
      };
    }
    const email = o.email || (st.user && st.user.email) || "";
    return {
      title: "Checkout",
      html: `
        ${pageHeader([["Home", "#/"], ["Checkout", ""]], "Checkout", "Review your order and pay securely. Free services skip this step.")}
        <section class="section"><div class="container stack">
          ${steps(["Details", "Payment", "Confirmation"], 1)}
          <div class="layout-main-side">
            <form class="card form-card stack" id="pay-form" novalidate aria-labelledby="pm-h">
              <h2 id="pm-h">Payment method</h2>
              ${demoNote("no payment is processed. Card details are only checked for format and never saved or sent. Use a test number such as 4242 4242 4242 4242 — never a real card.")}
              <div class="error-summary"></div>
              <fieldset class="choice-group">
                <legend class="sr-only">Payment method</legend>
                <div class="choice-row">
                  ${choice("radio", "method", "Credit or debit card", "card", true)}
                  ${choice("radio", "method", "Bank account", "bank", false)}
                  ${choice("radio", "method", "Pay in person", "person", false)}
                </div>
              </fieldset>
              <div data-method="card" class="stack" style="gap:18px">
                ${field({ label: "Name on card", name: "cardName", placeholder: "Maria Lopez", required: true, attrs: 'autocomplete="off"' })}
                ${field({ label: "Card number", name: "cardNumber", placeholder: "1234 5678 9012 3456", required: true, rule: "card", attrs: 'inputmode="numeric" autocomplete="off" maxlength="23"' })}
                <div class="form-grid form-grid-3">
                  ${field({ label: "Expiration", name: "exp", placeholder: "MM / YY", required: true, rule: "exp", attrs: 'inputmode="numeric" autocomplete="off" maxlength="7"' })}
                  ${field({ label: "Security code", name: "cvc", placeholder: "CVC", required: true, rule: "cvc", attrs: 'inputmode="numeric" autocomplete="off" maxlength="4"' })}
                  ${field({ label: "Billing ZIP", name: "zip", placeholder: "50010", required: true, rule: "zip", attrs: 'inputmode="numeric" autocomplete="off" maxlength="5"' })}
                </div>
              </div>
              <div data-method="bank" hidden class="note-box">
                <b>Pay from your bank account</b>
                <span>In the real site you would connect your bank securely through our payment partner. This prototype doesn’t collect bank details.</span>
              </div>
              <div data-method="person" hidden class="note-box">
                <b>Pay at our front desk</b>
                <span>Bring cash, check, or card to 120 Main Street (Mon–Fri 8 AM – 8 PM, Sat 9 AM – 5 PM) at least 2 days before your service.</span>
              </div>
              ${field({ label: "Email for receipt", name: "email", type: "email", value: email, placeholder: "maria@example.com", required: true, rule: "email", attrs: 'autocomplete="email"' })}
              ${choice("checkbox", "receipt", "Email my receipt", "yes", true)}
              <p class="small muted" style="display:flex;gap:8px;align-items:center">${icon("lock", "icon-inline")} Payments are processed by our secure payment partner. We never store your card number.</p>
              <button class="btn btn-primary btn-block" type="submit" id="pay-submit">Pay ${S.money(o.payNow)}</button>
            </form>
            <aside class="card stack sticky-side" aria-labelledby="os-h">
              <h2 id="os-h">Order summary</h2>
              <div class="stack-sm" style="gap:4px"><b>${esc(o.item)}</b><span class="small muted">${esc(o.subtitle)}</span></div>
              ${lines(o.rows, [o.totalLabel, S.money(o.total)])}
              <div class="note-box">
                <b>Need help paying?</b>
                <span>Ask for a fee waiver and staff will contact you before your event.</span>
                <button type="button" class="link" style="align-self:flex-start" id="waiver">Request a fee waiver</button>
              </div>
              <a class="link link-teal small" href="${o.back || "#/services"}">← Back to edit</a>
            </aside>
          </div>
        </div></section>`,
      init(root) {
        const f = root.querySelector("#pay-form");
        const method = () => f.querySelector('[name="method"]:checked').value;
        const sync = () => {
          const m = method();
          root.querySelectorAll("[data-method]").forEach((el) => { el.hidden = el.dataset.method !== m; });
          root.querySelector("#pay-submit").textContent = m === "card" ? `Pay ${S.money(o.payNow)}` : m === "bank" ? `Continue with bank (${S.money(o.payNow)})` : "Reserve and pay in person";
        };
        f.querySelectorAll('[name="method"]').forEach((r) => r.addEventListener("change", sync));
        // Format card number as the user types (4-digit groups)
        f.cardNumber.addEventListener("input", (e) => {
          const d = e.target.value.replace(/\D/g, "").slice(0, 19);
          e.target.value = d.replace(/(\d{4})(?=\d)/g, "$1 ");
        });
        f.exp.addEventListener("input", (e) => {
          const d = e.target.value.replace(/\D/g, "").slice(0, 4);
          e.target.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d;
        });
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(f)) return;
          const m = method();
          const em = f.email.value.trim();
          // Card fields are cleared immediately and never stored.
          ["cardName", "cardNumber", "exp", "cvc", "zip"].forEach((n) => { f[n].value = ""; });
          S.confirm({
            kind: o.kind, item: o.item, date: o.date, detail: o.detail, amount: o.payNow, email: em,
            paid: m === "card" || m === "bank",
            status: m === "person" ? "Reserved · pay in person" : o.status
          });
        });
        root.querySelector("#waiver").addEventListener("click", () => {
          S.confirm({ kind: o.kind, item: o.item, date: o.date, detail: o.detail, amount: 0, email: f.email.value.trim(), paid: false,
            status: "Fee waiver requested" });
        });
        sync();
      }
    };
  });

  BCS.route("/confirmation", "S19", (params) => {
    if (!S.get().lastConfirmation && params.demo) {
      S.set({ lastConfirmation: { ref: "BCS-2026-04817", item: "Main Hall booking", date: "Sat, Nov 21, 2026", status: "Pending staff confirmation", email: "maria@example.com" } });
    }
    const c = S.get().lastConfirmation;
    if (!c) {
      return {
        title: "Confirmation",
        html: `<section class="section"><div class="container"><div class="card confirm-card">
          <h1 tabindex="-1">No recent request</h1>
          <p class="muted">When you book, register, request, apply, or donate, your confirmation appears here.</p>
          <div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="#/services">Browse services</a><a class="btn btn-secondary" href="#/">Back to home</a></div>
        </div></div></section>`
      };
    }
    return {
      title: "Confirmation",
      html: `
        <section class="section" style="padding:64px 0"><div class="container">
          <div class="card confirm-card">
            <span class="confirm-icon">${icon("check")}</span>
            <h1 tabindex="-1">You’re all set!</h1>
            <p class="muted">We received your request.${c.email ? ` A confirmation email is on its way to <b>${esc(c.email)}</b>.` : ""}</p>
            <div class="ref-box">${lines([["Reference number", c.ref], ["Item", c.item], ["Date", c.date], ["Status", c.status]])}</div>
            <div class="stack-sm" style="gap:6px">
              <h2 style="font-size:18px">What happens next</h2>
              <p class="muted">Staff will confirm within one business day. You can view, change, or cancel anything from My Dashboard.</p>
            </div>
            ${demoNote("no email was actually sent. The reference number is randomly generated.")}
            <div class="btn-row" style="justify-content:center">
              <a class="btn btn-primary" href="#/dashboard">Go to My Dashboard</a>
              <a class="btn btn-secondary" href="#/">Back to home</a>
            </div>
          </div>
        </div></section>`
    };
  });
})();
