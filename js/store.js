/* Demo state, kept only in this browser's localStorage (MOCK — there is no server or database).
   Card numbers and passwords are never stored. Clear site data to reset the demo. */
(function () {
  const KEY = "bcs-prototype-v1";
  const D = BCS.data;

  function defaults() {
    return {
      user: null,
      // Event package defaults match the Figma frames S05–S08
      pkg: {
        include: { equipment: true, catering: true },
        space: { id: "main-hall", date: "Sat, Nov 21, 2026", day: 21, start: "4:00 PM", end: "11:00 PM",
                 eventType: "Wedding reception", guests: 150, contact: "", phone: "", notes: "" },
        equipment: { qty: { table: 10, chair: 80, sound: 1, projector: 0, linen: 10, stage: 0 }, period: 0, delivery: false },
        catering: { menu: "buffet", guests: 150, date: "Sat, Nov 21, 2026", time: "6:00 PM", diet: "" }
      },
      order: null,           // what S18 checkout will charge
      lastConfirmation: null, // what S19 shows
      submissions: [],       // shown on S20
      payments: [],          // shown on S20
      volunteer: null        // volunteer application status
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const s = JSON.parse(raw);
      const d = defaults();
      return Object.assign(d, s, { pkg: Object.assign(d.pkg, s.pkg || {}) });
    } catch (e) {
      return defaults();
    }
  }

  let state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode: keep in memory */ }
  }

  const money = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const moneyShort = (n) => "$" + (Number.isInteger(n) ? n.toLocaleString("en-US") : Number(n).toFixed(2));

  function toHours(t) {
    const m = /^(\d+):(\d+) (AM|PM)$/.exec(t || "");
    if (!m) return 0;
    let h = Number(m[1]) % 12 + Number(m[2]) / 60;
    if (m[3] === "PM") h += 12;
    return h;
  }

  const calc = {
    space(sp) {
      const space = D.spaces.find((s) => s.id === sp.id) || D.spaces[0];
      const hours = Math.max(0, toHours(sp.end) - toHours(sp.start));
      const fee = space.unit === "hour" ? space.price * hours : space.price;
      return { space, hours, fee, deposit: space.deposit, dueToday: fee + space.deposit };
    },
    equipment(eq) {
      const period = D.rentalPeriods[eq.period] || D.rentalPeriods[0];
      const lines = D.equipment
        .filter((it) => (eq.qty[it.id] || 0) > 0)
        .map((it) => {
          const q = eq.qty[it.id];
          return { label: q + " " + (q === 1 ? it.unit : it.plural), amount: q * it.price * period.days };
        });
      const items = lines.reduce((a, l) => a + l.amount, 0);
      const delivery = eq.delivery ? D.deliveryFee : 0;
      return { lines, items, delivery, subtotal: items + delivery, period };
    },
    catering(c) {
      const menu = D.menus.find((m) => m.id === c.menu) || D.menus[2];
      const guests = Math.max(0, Number(c.guests) || 0);
      const food = menu.price * guests;
      const staff = Math.ceil(guests / 50) * D.staffPer50Guests;
      return { menu, guests, food, staff, total: food + staff };
    },
    package(pkg) {
      const s = calc.space(pkg.space);
      const e = calc.equipment(pkg.equipment);
      const c = calc.catering(pkg.catering);
      const eAmt = pkg.include.equipment ? e.subtotal : 0;
      const cAmt = pkg.include.catering ? c.total : 0;
      const parts = s.fee + eAmt + cAmt;
      const partsCount = 1 + (pkg.include.equipment ? 1 : 0) + (pkg.include.catering ? 1 : 0);
      const discount = partsCount >= 2 ? Math.round(parts * D.packageDiscount * 100) / 100 : 0;
      const total = parts - discount + s.deposit;
      const depositToday = Math.round(total * D.packageDepositShare * 100) / 100;
      return { s, e, c, eAmt, cAmt, discount, total, depositToday, partsCount };
    }
  };

  function refNumber() {
    return "BCS-2026-" + String(Math.floor(10000 + Math.random() * 90000));
  }

  BCS.store = {
    get: () => state,
    set(patch) { state = Object.assign(state, patch); save(); },
    update(fn) { fn(state); save(); },
    reset() { state = defaults(); save(); },
    money, moneyShort, calc, toHours,

    /** Record a finished request/booking/payment and go to S19. */
    confirm({ kind, item, date, status, detail, amount, email, paid }) {
      const ref = refNumber();
      const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
      state.submissions.unshift({ ref, kind, title: item, detail: detail || date || "", status, tone: kind === "care" ? "grey" : "orange" });
      if (paid && amount > 0) state.payments.unshift({ date: today, label: item, amount });
      state.lastConfirmation = { ref, item, date: date || "—", status, email: email || (state.user && state.user.email) || "" };
      state.order = null;
      save();
      location.hash = "#/confirmation";
    }
  };
})();
