/* WP10 — S21 About & Contact (9:774). Contact form is MOCKED; the map is a placeholder (as in Figma). */
(function () {
  const { esc, icon, badge, pageHeader, field, demoNote, validate, formData } = BCS.ui;
  const S = BCS.store;
  const o = BCS.data.org;

  BCS.route("/about", "S21", () => {
    const user = S.get().user;
    return {
      title: "About & contact",
      html: `
        ${pageHeader([["Home", "#/"], ["About", ""]], "About Best Community Service",
          "We are a local non-profit that brings people together and helps neighbors live well. Our services are run by paid staff and volunteers and funded by donations and small fees.")}
        <section class="section"><div class="container stack">
          <div class="grid grid-3">
            ${[["heart", "Care for everyone", "No one is turned away for inability to pay."],
               ["users", "Neighbors helping neighbors", "Volunteers deliver many of our services."],
               ["building", "A home for the community", "Our building hosts life’s big moments."]]
              .map(([ic, t, d]) => `<article class="card stack-sm">${badge(ic)}<h2 style="font-size:19px">${t}</h2><p class="muted small">${d}</p></article>`).join("")}
          </div>
          <div class="grid" style="grid-template-columns:500px 1fr;align-items:start" id="about-grid">
            <div class="card stack">
              <h2>Visit or call</h2>
              <ul class="check-list">
                <li>${icon("map")}${esc(o.address)}</li>
                <li>${icon("clock")}${esc(o.hours)}</li>
                <li>${icon("phone")}<a href="tel:+15155550142">${esc(o.phone)}</a></li>
                <li>${icon("mail")}<a href="mailto:${esc(o.email)}">${esc(o.email)}</a></li>
              </ul>
              <div class="map-ph" role="img" aria-label="Map placeholder — 120 Main Street, Ames, IA">Map</div>
            </div>
            <form class="card form-card stack" id="contact-form" novalidate aria-labelledby="msg-h">
              <h2 id="msg-h">Send us a message</h2>
              <div class="error-summary"></div>
              <div class="form-grid">
                ${field({ label: "Name", name: "name", value: user ? (user.first + " " + (user.last || "")).trim() : "", placeholder: "Your name", required: true, attrs: 'autocomplete="name"' })}
                ${field({ label: "Email", name: "email", type: "email", value: user ? user.email : "", placeholder: "you@example.com", required: true, rule: "email", attrs: 'autocomplete="email"' })}
              </div>
              ${field({ label: "Topic", name: "topic", type: "select", value: "General question", options: ["General question", "Event spaces", "Classes", "Home care", "Rides", "Volunteering", "Donations"] })}
              ${field({ label: "Message", name: "message", type: "textarea", placeholder: "How can we help?", required: true, attrs: 'rows="5" maxlength="1000"' })}
              ${demoNote("messages aren’t sent anywhere in this prototype.")}
              <button class="btn btn-primary" type="submit" style="align-self:flex-start">Send message</button>
            </form>
          </div>
        </div></section>
        <style>@media (max-width:960px){#about-grid{grid-template-columns:1fr !important}}</style>`,
      init(root) {
        const f = root.querySelector("#contact-form");
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate(f, (form, err) => { if (form.message.value.trim() && form.message.value.trim().length < 10) err(form.message, "Please write at least 10 characters"); })) return;
          const d = formData(f);
          S.confirm({ kind: "message", item: "Message: " + d.topic, date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
            detail: d.topic, email: d.email.trim(), status: "Staff reply within 2 business days", paid: false, amount: 0 });
        });
      }
    };
  });
})();
