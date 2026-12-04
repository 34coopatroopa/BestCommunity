/* Browser end-to-end test for the prototype.
   How to run: start the site (python tools/serve.py), open http://localhost:8000,
   open the browser console (F12) and paste:   (await import('./tests/e2e.js')).run()
   It resets the demo data, then prints a table of PASS/FAIL rows. */

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const screen = () => $("main").dataset.screen;

async function go(hash) {
  if (location.hash === hash) BCS.render(); else location.hash = hash;
  await wait();
}
function set(form, name, value) {
  const el = form.elements[name];
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}
function tick(form, name, value) {
  const el = form.querySelector(`[name="${name}"][value="${value}"]`);
  if (!el.checked) el.click();
}
const ROUTE = {
  S00: "#/", S01: "#/services", S02: "#/login", S03: "#/register", S04: "#/event-spaces", S05: "#/book-space",
  S06: "#/equipment", S07: "#/catering", S08: "#/event-package", S09: "#/classes", S10: "#/class-registration",
  S11: "#/home-care", S12: "#/home-care/request", S13: "#/rides", S14: "#/rides/request", S15: "#/volunteer",
  S16: "#/volunteer/apply", S17: "#/donate", S18: "#/checkout", S19: "#/confirmation", S20: "#/dashboard", S21: "#/about"
};
const screenOfHref = (href) => {
  const path = (href || "").replace(/^.*#/, "#").split("?")[0];
  return Object.keys(ROUTE).find((k) => ROUTE[k] === path);
};

/* Valid sample entries (fake data) for each form */
const fill = {
  async S02() { const f = $("#login-form"); set(f, "email", "maria@example.com"); set(f, "password", "demo-pass-123"); },
  async S03() { const f = $("#reg-form"); set(f, "first", "Test"); set(f, "last", "User"); set(f, "email", "test@example.com");
    set(f, "phone", "5155550100"); set(f, "password", "demo-pass-123"); set(f, "confirm", "demo-pass-123"); f.terms.click(); },
  async S05() { const f = $("#book-form"); set(f, "contact", "Test User"); set(f, "phone", "(515) 555-0100"); },
  async S10() { const f = $("#reg-form"); set(f, "first", "Test"); set(f, "last", "User"); set(f, "email", "test@example.com"); },
  async S12() { const f = $("#care-form"); set(f, "recipient", "Pat Example"); set(f, "age", "80"); set(f, "address", "1 Test Street");
    set(f, "requester", "Test User"); set(f, "phone", "5155550100"); tick(f, "help", "Companion visits"); tick(f, "days", "Mon"); },
  async S14() { const f = $("#ride-form"); set(f, "pickup", "1 Test Street"); set(f, "dest", "Mercy Clinic, 900 Oak Ave"); set(f, "rider", "Pat Example"); set(f, "mobile", "5155550177"); },
  async S16() { const f = $("#vol-form"); set(f, "first", "Test"); set(f, "last", "User"); set(f, "email", "test@example.com"); set(f, "phone", "5155550123");
    set(f, "address", "1 Test Street"); tick(f, "roles", "driver"); tick(f, "days", "Sat"); f.consent.click(); },
  async S17() { const f = $("#don-form"); set(f, "name", "Test User"); set(f, "email", "test@example.com"); },
  async S18() { const f = $("#pay-form"); set(f, "cardName", "Test User"); set(f, "cardNumber", "4242424242424242"); set(f, "exp", "12/29");
    set(f, "cvc", "123"); set(f, "zip", "50010"); set(f, "email", "test@example.com"); },
  async S21() { const f = $("#contact-form"); set(f, "name", "Test User"); set(f, "email", "test@example.com"); set(f, "message", "Hello, this is a test message."); }
};

/* Figma links that happen through a form/button action instead of a plain link */
const actions = {
  "S02>S20": async () => { await go(ROUTE.S02); await fill.S02(); $("#login-form button[type=submit]").click(); },
  "S03>S20": async () => { await go(ROUTE.S03); await fill.S03(); $("#reg-form button[type=submit]").click(); },
  "S05>S18": async () => { await go(ROUTE.S05); await fill.S05(); $("#pay-btn").click(); },
  "S05>S08": async () => { await go(ROUTE.S05); await fill.S05(); $("#add-both").click(); },
  "S06>S18": async () => { await go(ROUTE.S06); $("#rent-btn").click(); },
  "S06>S08": async () => { await go(ROUTE.S06); $("#pkg-btn").click(); },
  "S07>S18": async () => { await go(ROUTE.S07); $("#quote-form button[type=submit]").click(); },
  "S07>S08": async () => { await go(ROUTE.S07); $("#cat-pkg").click(); },
  "S08>S18": async () => { await go(ROUTE.S08); $("#pkg-pay").click(); },
  "S10>S18": async () => { await go("#/class-registration?class=painting-for-all"); await fill.S10(); $('[data-action="pay"]').click(); },
  "S10>S19": async () => { await go("#/class-registration?class=painting-for-all"); await fill.S10(); $('[data-action="waiver"]').click(); },
  "S12>S19": async () => { await go(ROUTE.S12); await fill.S12(); $("#care-form button[type=submit]").click(); },
  "S14>S18": async () => { await go(ROUTE.S14); await fill.S14(); $('button[form="ride-form"]').click(); },
  "S16>S19": async () => { await go(ROUTE.S16); await fill.S16(); $("#vol-form button[type=submit]").click(); },
  "S17>S18": async () => { await go(ROUTE.S17); await fill.S17(); $("#don-btn").click(); },
  "S18>S19": async () => { await go(ROUTE.S17); await fill.S17(); $("#don-btn").click(); await wait(); await fill.S18(); $("#pay-submit").click(); },
  "S20>S00": async () => { await go(ROUTE.S20); $("#logout").click(); },
  "S21>S19": async () => { await go(ROUTE.S21); await fill.S21(); $("#contact-form button[type=submit]").click(); }
};

export async function run() {
  const rows = [];
  const add = (group, name, ok, detail = "") => rows.push({ group, check: name, result: ok ? "PASS" : "FAIL", detail });
  const errors = [];
  const onErr = (e) => errors.push(String(e.message || e.reason || e));
  window.addEventListener("error", onErr);
  window.addEventListener("unhandledrejection", onErr);
  BCS.store.reset();

  // A. Every screen renders
  for (const [id, hash] of Object.entries(ROUTE)) {
    await go(hash);
    const h1 = $("main h1");
    add("A. Screens", `${id} renders`, screen() === id && !!h1, h1 ? h1.textContent.trim().slice(0, 60) : "no h1");
  }

  // B. Header and footer on every screen
  for (const [id, hash] of Object.entries(ROUTE)) {
    await go(hash);
    const nav = $$("#site-header nav a").map((a) => screenOfHref(a.getAttribute("href")));
    const foot = $$("#site-footer a").map((a) => screenOfHref(a.getAttribute("href")));
    const ok = ["S00", "S01", "S15", "S17", "S21"].every((s) => nav.includes(s)) && (nav.includes("S02") || nav.includes("S20")) &&
      ["S04", "S09", "S11", "S13", "S15", "S17", "S21"].every((s) => foot.includes(s)) && !!$("#site-header .logo[href='#/']");
    add("B. Header/footer", `${id} header + footer links`, ok);
  }

  // C. Every Figma prototype link (→Sxx in layer names)
  const figma = (await (await fetch("tests/figma_links.json")).json()).screens;
  for (const [src, targets] of Object.entries(figma)) {
    for (const t of targets) {
      BCS.store.reset();
      const key = `${src}>${t}`;
      if (actions[key]) {
        await actions[key]();
        await wait();
        add("C. Figma links", `${src} → ${t} (action)`, screen() === t, "landed on " + screen());
      } else {
        // S19 needs a confirmation to show its buttons
        if (src === "S19") { await actions["S21>S19"](); await wait(); } else await go(src === "S10" ? "#/class-registration?class=painting-for-all" : ROUTE[src]);
        const link = $$("main a[href^='#/']").find((a) => screenOfHref(a.getAttribute("href")) === t);
        if (link) { link.click(); await wait(); }
        add("C. Figma links", `${src} → ${t} (link)`, !!link && screen() === t, link ? "landed on " + screen() : "no link found");
      }
    }
  }

  // D. Validation: submitting each empty form shows errors and stays on the page
  const forms = { S02: "#login-form", S03: "#reg-form", S05: "#book-form", S10: "#reg-form", S12: "#care-form", S14: "#ride-form",
    S16: "#vol-form", S17: "#don-form", S21: "#contact-form" };
  for (const [id, sel] of Object.entries(forms)) {
    BCS.store.reset();
    await go(id === "S10" ? "#/class-registration?class=painting-for-all" : ROUTE[id]);
    const f = $(sel);
    f.querySelectorAll("input[type=text],input[type=email],input[type=tel],input[type=password],input:not([type]),textarea").forEach((el) => { if (!el.disabled) el.value = ""; });
    f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true }));
    await wait(100);
    const n = $$(".field-error", f).length;
    add("D. Validation", `${id} empty form shows errors`, screen() === id && n > 0 && !!$(".error-summary[role=alert]", f), n + " errors");
  }
  // payment
  BCS.store.reset(); await go(ROUTE.S17); await fill.S17(); $("#don-btn").click(); await wait();
  $("#pay-form").requestSubmit(); await wait(100);
  add("D. Validation", "S18 empty card form shows errors", screen() === "S18" && $$(".field-error").length >= 5, $$(".field-error").length + " errors");

  // E. Journeys from the report (section 3)
  const J = async (name, steps) => {
    BCS.store.reset();
    const seen = [];
    for (const s of steps) { await s(); await wait(); seen.push(screen()); }
    return seen;
  };
  const click = (sel) => async () => $(sel).click();
  const link = (target) => async () => $$("main a[href^='#/']").find((a) => screenOfHref(a.getAttribute("href")) === target).click();
  const journeys = [
    ["1 Book an event package", "S00>S04>S05>S08>S18>S19>S20", [async () => go("#/"), link("S04"), click('a.cal-day[href*="day=20"]'),
      async () => { await fill.S05(); $("#add-both").click(); }, click("#pkg-pay"), async () => { await fill.S18(); $("#pay-submit").click(); }, link("S20")]],
    ["2 Register for a class", "S00>S09>S10>S18>S19", [async () => go("#/"), link("S09"), click('a[href*="painting-for-all"]'),
      async () => { await fill.S10(); $('[data-action="pay"]').click(); }, async () => { await fill.S18(); $("#pay-submit").click(); }]],
    ["3 Request home care", "S01>S11>S12>S19", [async () => go(ROUTE.S01), link("S11"), link("S12"),
      async () => { await fill.S12(); $("#care-form button[type=submit]").click(); }]],
    ["4 Request a ride", "S01>S13>S14>S18>S19", [async () => go(ROUTE.S01), link("S13"), link("S14"),
      async () => { await fill.S14(); $('button[form="ride-form"]').click(); }, async () => { await fill.S18(); $("#pay-submit").click(); }]],
    ["5 Volunteer", "S00>S15>S16>S19", [async () => go("#/"), link("S15"), link("S16"),
      async () => { await fill.S16(); $("#vol-form button[type=submit]").click(); }]],
    ["6 Donate", "S00>S17>S18>S19", [async () => go("#/"), link("S17"),
      async () => { await fill.S17(); $("#don-btn").click(); }, async () => { await fill.S18(); $("#pay-submit").click(); }]],
    ["7 Create account → dashboard", "S02>S03>S20", [async () => go(ROUTE.S02), async () => $("a[href='#/register']").click(),
      async () => { await fill.S03(); $("#reg-form button[type=submit]").click(); }]]
  ];
  for (const [name, expect, steps] of journeys) {
    const seen = (await J(name, steps)).join(">");
    add("E. Journeys", name, seen === expect, seen);
  }

  // F. Data carries through
  BCS.store.reset();
  await actions["S18>S19"](); await wait();
  const ref = $(".ref-box") && $(".ref-box").innerText.match(/BCS-2026-\d{5}/);
  await go(ROUTE.S20);
  add("F. Data", "Confirmation reference appears on dashboard", !!ref && $("#items").innerText.includes(ref[0]), ref ? ref[0] : "no ref");
  add("F. Data", "Payment appears in Payments & donations", $("[data-panel=items]").innerText.includes("One-time donation"));
  add("F. Data", "No card number stored in localStorage", !JSON.stringify(localStorage).includes("4242"));
  BCS.store.reset(); await go(ROUTE.S08);
  add("F. Data", "Package total matches Figma ($4,382.25 / deposit $1,095.56)", $("aside").innerText.includes("$4,382.25") && $("aside").innerText.includes("$1,095.56"));
  await go("#/class-registration?class=painting-for-all");
  add("F. Data", "Class total matches Figma ($60.00)", $("aside").innerText.includes("$60.00"));
  await go(ROUTE.S14);
  add("F. Data", "Ride total matches Figma ($4.00)", $("#ride-lines").innerText.includes("$4.00"));
  await go(ROUTE.S06);
  add("F. Data", "Equipment subtotal matches Figma ($315.00)", $("#rent-lines").innerText.includes("$315.00"));
  await go(ROUTE.S07);
  add("F. Data", "Catering estimate matches Figma ($3,540.00)", $("#quote-lines").innerText.includes("$3,540.00"));

  // G. Accessibility basics on every screen
  for (const [id, hash] of Object.entries(ROUTE)) {
    await go(hash);
    const unlabeled = $$("main input, main select, main textarea").filter((el) => el.type !== "hidden" &&
      !(el.id && $(`label[for="${el.id}"]`)) && !el.closest("label") && !el.getAttribute("aria-label"));
    const nameless = $$("main a, main button").filter((el) => !el.hidden && !(el.textContent.trim() || el.getAttribute("aria-label")));
    const h1s = $$("main h1").length;
    add("G. Accessibility", `${id} labels, names, one h1`, !unlabeled.length && !nameless.length && h1s === 1,
      `${unlabeled.length} unlabeled, ${nameless.length} nameless, ${h1s} h1`);
  }

  // H. Filters
  BCS.store.reset(); await go(ROUTE.S01);
  $('[data-filter="outreach"]').click(); await wait(50);
  add("H. Filters", "S01 Outreach filter shows 2 services", $$("#svc-grid > article:not([hidden])").length === 2);
  await go(ROUTE.S09);
  $('.filter-pill[data-filter="free"]').click(); await wait(50);
  add("H. Filters", "S09 Free filter shows 3 classes", $$("#cls-grid > article:not([hidden])").length === 3);

  add("Z. Console", "No JavaScript errors during the run", errors.length === 0, errors.join(" | "));
  window.removeEventListener("error", onErr);
  window.removeEventListener("unhandledrejection", onErr);
  BCS.store.reset();
  await go("#/");
  console.table(rows);
  const failed = rows.filter((r) => r.result === "FAIL");
  console.log(`${rows.length - failed.length}/${rows.length} checks passed`);
  return { passed: rows.length - failed.length, total: rows.length, failed, rows };
}
