/* App shell: hash router + shared Header (Figma 2:2) and Footer (Figma 2:18).
   Hash routes (#/services) keep every page working after a refresh on any static host. */
(function () {
  const { esc, icon } = BCS.ui;
  const routes = BCS.routes; // registered by js/screens/*.js

  const NAV = [
    ["Home", "#/", ["S00"]],
    ["Services", "#/services", ["S01", "S04", "S05", "S06", "S07", "S08", "S09", "S10", "S11", "S12", "S13", "S14"]],
    ["Volunteer", "#/volunteer", ["S15", "S16"]],
    ["Donate", "#/donate", ["S17"]],
    ["About", "#/about", ["S21"]]
  ];

  function renderHeader(screenId) {
    const user = BCS.store.get().user;
    const account = user
      ? `<a class="btn btn-primary btn-sm" href="#/dashboard"${screenId === "S20" ? ' aria-current="page"' : ""}>My Dashboard</a>`
      : `<a class="btn btn-primary btn-sm" href="#/login"${screenId === "S02" ? ' aria-current="page"' : ""}>Log in</a>`;
    document.getElementById("site-header").innerHTML = `
      <div class="container header-inner">
        <a class="logo" href="#/" aria-label="Best Community Service — home">
          <span class="logo-mark"><img src="assets/icons/heart-logo.svg" alt="" width="22" height="22"></span>
          <span class="logo-text"><b>Best Community</b><span>Service</span></span>
        </a>
        <span class="header-spacer"></span>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="#0F5257" stroke-width="2" stroke-linecap="round"/></svg>
          Menu
        </button>
        <nav class="main-nav" id="main-nav" aria-label="Main">
          ${NAV.map(([label, href, ids]) =>
            `<a href="${href}"${ids.includes(screenId) ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
          ${account}
        </nav>
      </div>`;
    const btn = document.querySelector(".menu-toggle");
    const nav = document.getElementById("main-nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  }

  function renderFooter() {
    const o = BCS.data.org;
    document.getElementById("site-footer").innerHTML = `
      <div class="container footer-inner">
        <div class="footer-about">
          <b>${esc(o.name)}</b>
          <span>${esc(o.tagline)}</span>
          <span>120 Main Street · ${esc(o.phone)} · ${esc(o.email)}</span>
        </div>
        <nav class="footer-col" aria-label="Services">
          <h2>Services</h2>
          <a href="#/event-spaces">Event spaces</a>
          <a href="#/classes">Classes</a>
          <a href="#/home-care">Home care</a>
          <a href="#/rides">Rides</a>
        </nav>
        <nav class="footer-col" aria-label="Get involved">
          <h2>Get involved</h2>
          <a href="#/volunteer">Volunteer</a>
          <a href="#/donate">Donate</a>
          <a href="#/about">About &amp; contact</a>
        </nav>
      </div>
      <div class="container footer-note">
        Functional prototype for SE 3290 (Cooper Hoy, Hrushi Bhatt, Marcus Yeung). Demo data only — nothing you enter is sent, stored on a server, or charged.
        <button type="button" class="link" id="reset-demo" style="color:#c7dbd9;font-weight:500;font-size:12.5px;margin-left:6px">Reset demo data</button>
      </div>`;
    document.getElementById("reset-demo").addEventListener("click", () => {
      BCS.store.reset();
      BCS.ui.toast("Demo data reset.");
      render();
    });
  }

  function parse() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = raw.split("?");
    const params = Object.fromEntries(new URLSearchParams(qs || ""));
    return { path: path || "/", params };
  }

  function notFound() {
    return {
      id: "404", title: "Page not found",
      html: `${BCS.ui.pageHeader([["Home", "#/"], ["Not found", ""]], "We couldn’t find that page", "The link may be old or mistyped.")}
        <section class="section"><div class="container"><a class="btn btn-primary" href="#/">Back to home</a></div></section>`
    };
  }

  let lastPath = null;
  function render() {
    const { path, params } = parse();
    const route = routes[path];
    const view = route ? Object.assign({ id: route.id }, route.render(params)) : notFound();
    const main = document.getElementById("main");
    main.innerHTML = view.html;
    main.dataset.screen = view.id;
    document.title = (view.title ? view.title + " · " : "") + "Best Community Service";
    renderHeader(view.id);
    if (view.init) view.init(main, params);
    // Move focus to the page heading for screen readers / keyboard users on navigation
    if (lastPath !== null && lastPath !== path) {
      window.scrollTo(0, 0);
      const h1 = main.querySelector("h1");
      if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    }
    lastPath = path;
  }

  BCS.render = render;
  renderFooter();
  // The skip link can't use href="#main" as a jump: the hash is the route. Move focus instead.
  document.querySelector(".skip-link").addEventListener("click", (e) => {
    e.preventDefault();
    const main = document.getElementById("main");
    main.focus();
    main.scrollIntoView();
  });
  window.addEventListener("hashchange", render);
  render();
})();
