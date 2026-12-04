/* WP8 — S13 Shuttle & Rides (7:506) and S14 Ride Request (7:625). Fares from Figma. */
(function () {
  const { esc, icon, badge, pageHeader, field, choice, choiceGroup, lines, demoNote, validate, formData } = BCS.ui;
  const S = BCS.store;
  const D = BCS.data;
  const F = D.fares;

  BCS.route("/rides", "S13", () => ({
    title: "Shuttle & rides",
    html: `
      ${pageHeader([["Home", "#/"], ["Services", "#/services"], ["Shuttle & rides", ""]], "Shuttle and ride service",
        "Volunteer and staff drivers take you to appointments, errands, and community events. Wheelchair-accessible vans are available.")}
      <section class="section"><div class="container stack">
        <h2 class="h3">Where we can take you</h2>
        <div class="grid grid-3">
          ${[["heart", "Medical appointments", "Doctor, dentist, therapy, and pharmacy trips. Driver waits or returns."],
             ["cart", "Groceries & errands", "Weekly grocery runs, bank, and post office."],
             ["users", "Community events", "Rides to classes, meetings, and events at our building."]]
            .map(([ic, t, d]) => `<article class="card stack-sm">${badge(ic)}<h3 style="font-size:19px">${t}</h3><p class="muted small">${d}</p></article>`).join("")}
        </div>
        <div class="grid grid-2">
          <div class="card stack">
            <h2>Service area and hours</h2>
            <ul class="check-list">
              <li>${icon("map")}Within 15 miles of our building</li>
              <li>${icon("clock")}Monday – Friday, 8:00 AM – 6:00 PM</li>
              <li>${icon("clock")}Saturday, 9:00 AM – 2:00 PM</li>
              <li>${icon("calendar")}Book at least 2 days ahead</li>
            </ul>
          </div>
          <div class="card stack">
            <h2>Fares</h2>
            ${lines([["One way", S.money(F.oneWay)], ["Round trip", S.money(F.roundTrip)], ["Seniors and riders with disabilities", S.money(F.reducedPerLeg) + " one way"],
              ["Wheelchair-accessible van", "No extra charge"], ["Fee waiver", "Available on request"]])}
          </div>
        </div>
        <div class="callout callout-peach">
          ${badge("bus")}
          <div class="grow"><h2>Need a ride?</h2><p class="muted">Book one-time or weekly rides in about two minutes.</p></div>
          <a class="btn btn-accent" href="#/rides/request">Request a ride</a>
        </div>
      </div></section>`
  }));

  const rideDates = ["Wed, Nov 11, 2026", "Thu, Nov 12, 2026", "Fri, Nov 13, 2026", "Mon, Nov 16, 2026", "Tue, Nov 17, 2026"];
  const pickTimes = ["8:00 AM", "8:30 AM", "9:15 AM", "10:00 AM", "11:00 AM", "1:00 PM", "2:30 PM", "4:00 PM"];
  const retTimes = ["10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "3:00 PM", "4:30 PM", "5:30 PM"];

  BCS.route("/rides/request", "S14", () => ({
    title: "Request a ride",
    html: `
      ${pageHeader([["Home", "#/"], ["Shuttle & rides", "#/rides"], ["Request", ""]], "Request a ride",
        "We will confirm your driver and pickup time by text the day before.")}
      <section class="section"><div class="container layout-main-side">
        <form class="card form-card stack" id="ride-form" novalidate aria-labelledby="td-h">
          <h2 id="td-h">Trip details</h2>
          <div class="error-summary"></div>
          ${choiceGroup("Trip type", "radio", "trip", [["One way", "one"], ["Round trip", "round", true]])}
          ${field({ label: "Pickup address", name: "pickup", placeholder: "214 Elm Street, Apt 2", required: true, attrs: 'autocomplete="street-address"' })}
          ${field({ label: "Destination", name: "dest", placeholder: "Mercy Clinic, 900 Oak Ave", required: true })}
          <div class="form-grid form-grid-3">
            ${field({ label: "Date", name: "date", type: "select", value: rideDates[0], options: rideDates })}
            ${field({ label: "Pickup time", name: "ptime", type: "select", value: "9:15 AM", options: pickTimes })}
            ${field({ label: "Return time", name: "rtime", type: "select", value: "11:00 AM", options: retTimes })}
          </div>
          <div class="form-grid">
            ${field({ label: "Rider name", name: "rider", placeholder: "Robert Lopez", required: true, attrs: 'autocomplete="name"' })}
            ${field({ label: "Mobile for texts", name: "mobile", type: "tel", placeholder: "(515) 555-0177", required: true, rule: "phone", attrs: 'autocomplete="tel"' })}
            ${field({ label: "Passengers", name: "pax", type: "select", value: "1", options: ["1", "2", "3", "4"] })}
            ${field({ label: "Trip purpose", name: "purpose", type: "select", value: "Medical appointment", options: ["Medical appointment", "Groceries & errands", "Community event", "Other"] })}
          </div>
          <div class="stack-sm">
            ${choice("checkbox", "accessible", "Wheelchair-accessible vehicle needed", "yes", true)}
            ${choice("checkbox", "weekly", "Repeat this ride every week", "yes", false)}
            ${choice("checkbox", "reduced", "Rider is 65+ or has a disability (reduced fare)", "yes", true)}
          </div>
          ${demoNote("no driver is booked and no text is sent.")}
        </form>
        <aside class="card stack sticky-side" aria-labelledby="rsum-h">
          <h2 id="rsum-h">Summary</h2>
          <div id="ride-lines" aria-live="polite"></div>
          <button class="btn btn-primary btn-block" type="submit" form="ride-form">Continue to payment</button>
          <p class="small muted">Cancel free of charge up to 2 hours before pickup.</p>
        </aside>
      </div></section>`,
    init(root) {
      const f = root.querySelector("#ride-form");
      const calc = () => {
        const d = formData(f);
        const round = d.trip === "round";
        const legs = round ? 2 : 1;
        const pax = Number(d.pax) || 1;
        let fareLabel, perPax;
        if (d.reduced) { perPax = F.reducedPerLeg * legs; fareLabel = ["Reduced fare", `${S.money(F.reducedPerLeg)} × ${legs * pax}`]; }
        else { perPax = round ? F.roundTrip : F.oneWay; fareLabel = ["Fare", pax > 1 ? `${S.money(perPax)} × ${pax}` : S.money(perPax)]; }
        const total = perPax * pax;
        return { d, round, total, rows: [["Trip", round ? "Round trip" : "One way"], ["Date", d.date.replace(", 2026", "")],
          ["Vehicle", d.accessible ? "Accessible van" : "Car"], fareLabel].concat(d.weekly ? [["Repeats", "Weekly (billed per ride)"]] : []) };
      };
      const refresh = () => {
        const c = calc();
        root.querySelector("#ride-lines").innerHTML = lines(c.rows, ["Total", S.money(c.total)]);
        root.querySelector('[name="rtime"]').closest(".field").hidden = !c.round;
      };
      f.addEventListener("change", refresh);
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validate(f, (form, err) => {
          if (calc().round && retTimes.indexOf(form.rtime.value) >= 0) {
            const h = (t) => BCS.store.toHours(t);
            if (h(form.rtime.value) <= h(form.ptime.value)) err(form.rtime, "Return time must be after pickup time");
          }
        })) return;
        const c = calc();
        const d = c.d;
        const title = `${c.round ? "Round-trip" : "One-way"} ride to ${d.dest.split(",")[0]}`;
        S.set({ order: {
          kind: "ride", item: title, subtitle: `${d.date} · Pickup ${d.ptime}${c.round ? " · Return " + d.rtime : ""}`,
          rows: c.rows.slice(2), totalLabel: "Total due", total: c.total, payNow: c.total, date: d.date,
          detail: `${d.date.replace(", 2026", "")} · Pickup ${d.ptime}${d.weekly ? " · Weekly" : ""}`,
          status: "Driver to be assigned", back: "#/rides/request"
        } });
        location.hash = "#/checkout";
      });
      refresh();
    }
  }));
})();
