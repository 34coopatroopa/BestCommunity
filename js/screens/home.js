/* WP2 — S00 Home (Figma 3:2) and S01 Services (Figma 4:32) */
(function () {
  const { esc, icon, badge, pageHeader } = BCS.ui;
  const D = BCS.data;

  BCS.route("/", "S00", () => ({
    title: "Home",
    html: `
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <span class="pill pill-white" style="align-self:flex-start">Your local non-profit</span>
            <h1>Everything our community needs, in one place.</h1>
            <p class="lead">Book a hall for your event, take a class, request home care or a ride, volunteer, or give. Many services are free, and the rest carry a small fee that keeps our doors open.</p>
            <div class="btn-row">
              <a class="btn btn-primary" href="#/services">Explore services</a>
              <a class="btn btn-secondary" href="#/donate">Donate</a>
            </div>
          </div>
          <aside class="card week-card" aria-labelledby="week-h">
            <h2 id="week-h">Happening this week</h2>
            ${D.thisWeek.map((e) => `
              <a class="event-row" href="${e.to}">
                <span class="date-badge" aria-hidden="true">${e.day}</span>
                <span><span class="event-title">${esc(e.title)}</span><br><span class="small muted">${esc(e.meta)}</span></span>
                <span class="sr-only">(${e.day})</span>
              </a>`).join("")}
            <a class="btn btn-secondary btn-block" href="#/classes">See all classes</a>
          </aside>
        </div>
      </section>

      <section class="section" aria-labelledby="svc-h">
        <div class="container stack" style="gap:28px">
          <div class="section-head">
            <div class="grow">
              <h2 class="h2" id="svc-h">Our services</h2>
              <p>In-house services at our building and outreach services that come to you.</p>
            </div>
            <a class="btn btn-secondary" href="#/services">View all services</a>
          </div>
          <div class="grid grid-4">
            ${D.services.filter((s) => !s.notOnHome).map((s) => `
              <a class="card card-pad-24 service-card" href="${s.to}">
                ${badge(s.icon)}
                <span class="title">${esc(s.home)}</span>
                <span class="desc">${esc(s.homeDesc)}</span>
                <span class="more">Learn more →</span>
              </a>`).join("")}
          </div>
        </div>
      </section>

      <section class="section section-white" aria-labelledby="how-h">
        <div class="container stack" style="gap:28px">
          <h2 class="h2" id="how-h">How it works</h2>
          <ol class="grid grid-3" style="list-style:none;padding:0;margin:0">
            <li class="how-step"><span class="num num-orange" aria-hidden="true">1</span><h3>Find a service</h3><p>Browse services, prices, and open dates. No account needed to look.</p></li>
            <li class="how-step"><span class="num num-orange" aria-hidden="true">2</span><h3>Request or book</h3><p>Fill out a short form. Free services need no payment.</p></li>
            <li class="how-step"><span class="num num-orange" aria-hidden="true">3</span><h3>Pay a small fee if needed</h3><p>Pay securely online, or apply for a fee waiver.</p></li>
          </ol>
        </div>
      </section>

      <section class="band" aria-labelledby="band-h">
        <div class="container band-inner">
          <div style="flex:1">
            <h2 id="band-h">Powered by volunteers and donors</h2>
            <p>Last year, 140 volunteers gave 6,200 hours, and 380 donors funded free classes and rides.</p>
          </div>
          <div class="btn-row">
            <a class="btn btn-light" href="#/volunteer">Become a volunteer</a>
            <a class="btn btn-accent" href="#/donate">Give today</a>
          </div>
        </div>
      </section>`
  }));

  const FILTERS = [["All services", "all"], ["In-house", "in-house"], ["Outreach", "outreach"], ["Free", "free"], ["Get involved", "involved"]];

  BCS.route("/services", "S01", (params) => {
    const active = FILTERS.some(([, v]) => v === params.filter) ? params.filter : "all";
    return {
      title: "Services",
      html: `
        ${pageHeader([["Home", "#/"], ["Services", ""]], "All services",
          "Everything Best Community Service offers. In-house services happen at our building; outreach services come to you. Fees are small and many services are free.")}
        <section class="section">
          <div class="container stack" style="gap:28px">
            <div class="filters" role="group" aria-label="Filter services">
              ${FILTERS.map(([l, v]) => `<button type="button" class="filter-pill" data-filter="${v}" aria-pressed="${v === active}">${l}</button>`).join("")}
            </div>
            <p class="sr-only" aria-live="polite" id="svc-count"></p>
            <div class="grid grid-3" id="svc-grid">
              ${D.services.map((s) => `
                <article class="card service-card" data-tags="${s.tags.join(" ")}">
                  <div style="display:flex;gap:12px;align-items:center">
                    ${badge(s.icon)}
                    <h2 class="title" style="font-size:19px">${esc(s.name)}</h2>
                  </div>
                  <div class="pill-row"><span class="pill pill-teal">${esc(s.type)}</span><span class="pill pill-orange">${esc(s.fee)}</span></div>
                  <p class="desc" style="font-size:15px">${esc(s.desc)}</p>
                  <a class="btn btn-secondary btn-sm" style="align-self:flex-start;margin-top:auto" href="${s.to}" aria-label="View details: ${esc(s.name)}">View details</a>
                </article>`).join("")}
            </div>
            <div class="empty-state card" id="svc-empty" hidden><b>No services match this filter.</b><button class="btn btn-secondary btn-sm" data-filter="all" type="button">Show all services</button></div>
            <div class="callout callout-peach">
              <div class="grow"><h2>Need help paying a fee?</h2>
              <p class="muted" style="margin-top:6px">Any client can ask for a fee waiver during checkout. We never turn anyone away for inability to pay.</p></div>
            </div>
          </div>
        </section>`,
      init(root) {
        const apply = (f) => {
          let n = 0;
          root.querySelectorAll("#svc-grid > article").forEach((c) => {
            const show = f === "all" || c.dataset.tags.split(" ").includes(f);
            c.hidden = !show;
            if (show) n++;
          });
          root.querySelectorAll(".filter-pill").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === f)));
          root.querySelector("#svc-empty").hidden = n > 0;
          root.querySelector("#svc-count").textContent = n + " services shown";
        };
        root.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => apply(b.dataset.filter)));
        apply(active);
      }
    };
  });
})();
