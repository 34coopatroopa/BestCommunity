/* WP7 — S11 Home Care (6:691) and S12 Home Care Request (7:362). Requests are MOCKED (not sent). */
(function () {
  const { esc, icon, badge, pageHeader, field, choice, choiceGroup, chips, lines, demoNote, validate, formData } = BCS.ui;
  const S = BCS.store;
  const D = BCS.data;

  BCS.route("/home-care", "S11", () => ({
    title: "Home care",
    html: `
      ${pageHeader([["Home", "#/"], ["Services", "#/services"], ["Home care", ""]], "Home care for elderly and handicapped neighbors",
        "Trained volunteers and staff visit your home to help with daily life, so you can stay independent and connected.")}
      <section class="section"><div class="container stack">
        <h2 class="h3">What we help with</h2>
        <div class="grid grid-3">
          ${[["users", "Companion visits", "Conversation, reading, games, and short walks. Weekly or every other week."],
             ["home", "Help around the house", "Light cleaning, laundry, meal prep, and grocery put-away."],
             ["heart", "Personal care support", "Help with mobility and daily routines from trained staff."]]
            .map(([ic, t, d]) => `<article class="card stack-sm">${badge(ic)}<h3 style="font-size:19px">${t}</h3><p class="muted small">${d}</p></article>`).join("")}
        </div>
        <div class="grid grid-2">
          <div class="card stack">
            <h2>Eligibility and fees</h2>
            ${lines([["Residents 65 and older", "Eligible"], ["Residents with a disability", "Eligible"], ["Income-eligible households", "Free"], ["All other households", "$15 / visit"]])}
          </div>
          <div class="card stack">
            <h2>How it works</h2>
            <ol class="num-list">
              <li><span class="num">1</span>Send a short request online or by phone.</li>
              <li><span class="num">2</span>A coordinator calls to schedule a free home visit.</li>
              <li><span class="num">3</span>We match you with a screened caregiver and set a schedule.</li>
            </ol>
          </div>
        </div>
        <div class="callout callout-mint">
          ${badge("lock")}
          <div class="grow"><h2>Your information stays private</h2><p class="muted">Only your coordinator and assigned caregiver can see your care details.</p></div>
          <a class="btn btn-primary" href="#/home-care/request">Request home care</a>
        </div>
      </div></section>`
  }));

  BCS.route("/home-care/request", "S12", () => {
    const user = S.get().user;
    return {
      title: "Request home care",
      html: `
        ${pageHeader([["Home", "#/"], ["Home care", "#/home-care"], ["Request", ""]], "Request home care",
          "Tell us who needs care and what would help. A coordinator will call within two business days.")}
        <section class="section"><div class="container layout-main-side">
          <form class="card form-card stack" id="care-form" novalidate aria-labelledby="who-h">
            <h2 id="who-h" class="sr-only">Care request form</h2>
            <div class="error-summary"></div>
            ${choiceGroup("Who needs care?", "radio", "who", [["Myself", "self"], ["A family member or friend", "other", true]], { heading: true })}
            <div class="form-grid">
              ${field({ label: "Care recipient name", name: "recipient", placeholder: "Robert Lopez", required: true })}
              ${field({ label: "Age", name: "age", type: "number", placeholder: "78", required: true, rule: "positive", attrs: 'min="1" max="120" inputmode="numeric"' })}
              ${field({ label: "Home address", name: "address", placeholder: "214 Elm Street, Apt 2", required: true, cls: "span-all", attrs: 'autocomplete="street-address"' })}
            </div>
            <div class="form-grid" id="requester">
              ${field({ label: "Your name", name: "requester", value: user ? (user.first + " " + (user.last || "")).trim() : "", placeholder: "Maria Lopez", required: true, attrs: 'autocomplete="name"' })}
              ${field({ label: "Phone", name: "phone", type: "tel", value: user ? user.phone || "" : "", placeholder: "(515) 555-0100", required: true, rule: "phone", attrs: 'autocomplete="tel"' })}
            </div>
            ${choiceGroup("Type of help needed", "checkbox", "help", ["Companion visits", "Help around the house", "Personal care"], { required: true, message: "Choose at least one type of help" })}
            ${chips("Preferred days", "checkbox", "days", D.days, { required: true, message: "Choose at least one day" })}
            <div class="form-grid">
              ${field({ label: "Preferred time", name: "time", type: "select", value: "Mornings (9 AM – 12 PM)", options: ["Mornings (9 AM – 12 PM)", "Afternoons (12 – 4 PM)", "Evenings (4 – 7 PM)", "Any time"] })}
              ${field({ label: "Eligibility", name: "elig", type: "select", value: "Age 65 or older", options: ["Age 65 or older", "Has a disability", "Income-eligible household", "Other"] })}
            </div>
            ${choice("checkbox", "free", "I would like to apply for free care (income-eligible)", "yes", false)}
            ${field({ label: "Anything else we should know?", name: "notes", type: "textarea", placeholder: "Mobility, pets, allergies, language preference…" })}
            ${demoNote("this request isn’t sent anywhere. Please use made-up details.")}
            <button class="btn btn-primary" type="submit" style="align-self:flex-start">Submit request</button>
          </form>
          <aside class="card stack sticky-side" aria-labelledby="next-h">
            <h2 id="next-h">What happens next</h2>
            <ol class="num-list">
              <li><span class="num">1</span>We review your request within 2 business days.</li>
              <li><span class="num">2</span>A coordinator calls to schedule a free home visit.</li>
              <li><span class="num">3</span>You are matched with a screened caregiver.</li>
              <li><span class="num">4</span>Visits start on your chosen days.</li>
            </ol>
          </aside>
        </div></section>`,
      init(root) {
        const f = root.querySelector("#care-form");
        const sync = () => {
          const self = f.querySelector('[name="who"]:checked').value === "self";
          root.querySelector('[name="requester"]').closest(".field").querySelector("label").textContent = self ? "Your name (same as recipient)" : "Your name";
          root.querySelector('[name="requester"]').required = !self;
          if (self) root.querySelector('[name="requester"]').value = f.recipient.value;
        };
        f.querySelectorAll('[name="who"]').forEach((r) => r.addEventListener("change", sync));
        f.recipient.addEventListener("input", sync);
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(f)) return;
          const d = formData(f);
          const days = [].concat(d.days);
          const help = [].concat(d.help);
          S.confirm({
            kind: "care", item: "Home care for " + d.recipient.trim(), date: days.join(", ") + " · " + d.time.split(" (")[0],
            detail: `${days.join(", ")} ${d.time.split(" (")[0].toLowerCase()} · ${help.join(", ")}`,
            status: d.free ? "Under review · free care requested" : "Under review", paid: false, amount: 0
          });
        });
        sync();
      }
    };
  });
})();
