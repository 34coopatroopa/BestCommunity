/* Shared UI building blocks used by every screen (header/footer live in app.js). */
(function () {
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const icon = (name, cls = "") => `<img src="assets/icons/${name}.svg" alt="" width="24" height="24" class="${cls}">`;
  const badge = (name) => `<span class="icon-badge">${icon(name)}</span>`;

  /** Page header: breadcrumb, H1, lead (Figma "Page header" frame). crumbs = [[label, href], ...] */
  function pageHeader(crumbs, title, lead) {
    const bc = crumbs.map(([label, href], i) =>
      i < crumbs.length - 1 ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`
    ).join(" / ");
    return `
      <section class="page-header">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">${bc}</nav>
          <h1 tabindex="-1">${esc(title)}</h1>
          ${lead ? `<p class="lead">${esc(lead)}</p>` : ""}
        </div>
      </section>`;
  }

  let uid = 0;
  /** Text-like input field. opts: {label, name, type, value, placeholder, required, rule, hint, cls, attrs} */
  function field(o) {
    const id = "f-" + (o.name || "x") + "-" + (++uid);
    const req = o.required ? " required aria-required=\"true\"" : "";
    const rule = o.rule ? ` data-rule="${o.rule}"` : "";
    const val = o.value != null ? ` value="${esc(o.value)}"` : "";
    const ph = o.placeholder ? ` placeholder="${esc(o.placeholder)}"` : "";
    let control;
    if (o.type === "textarea") {
      control = `<textarea id="${id}" name="${o.name}"${ph}${req}${rule} ${o.attrs || ""}>${esc(o.value || "")}</textarea>`;
    } else if (o.type === "select") {
      const opts = o.options.map((op) => {
        const v = typeof op === "object" ? op.value : op;
        const l = typeof op === "object" ? op.label : op;
        return `<option value="${esc(v)}"${String(v) === String(o.value) ? " selected" : ""}>${esc(l)}</option>`;
      }).join("");
      control = `<select id="${id}" name="${o.name}"${req}${rule} ${o.attrs || ""}>${o.placeholder ? `<option value="">${esc(o.placeholder)}</option>` : ""}${opts}</select>`;
    } else {
      control = `<input id="${id}" name="${o.name}" type="${o.type || "text"}"${val}${ph}${req}${rule} ${o.attrs || ""}>`;
    }
    return `<div class="field ${o.cls || ""}">
      <label for="${id}">${esc(o.label)}</label>
      ${control}
      ${o.hint ? `<span class="hint">${esc(o.hint)}</span>` : ""}
    </div>`;
  }

  /** Checkbox or radio */
  function choice(type, name, label, value, checked, attrs = "") {
    return `<label class="choice"><input type="${type}" name="${name}" value="${esc(value)}"${checked ? " checked" : ""} ${attrs}><span>${esc(label)}</span></label>`;
  }

  /** Group of checkboxes/radios with a legend; required groups get data-required */
  function choiceGroup(legend, type, name, items, opts = {}) {
    const inner = items.map((it) => {
      const [label, value, checked] = Array.isArray(it) ? it : [it, it, false];
      return choice(type, name, label, value, checked);
    }).join("");
    return `<fieldset class="choice-group" ${opts.required ? `data-required="${esc(opts.message || "Choose at least one option")}"` : ""}>
      <legend${opts.heading ? ' class="legend-h2"' : ""}>${esc(legend)}</legend><div class="choice-row">${inner}</div></fieldset>`;
  }

  /** Day/amount chips (checkbox or radio styled as pills) */
  function chips(legend, type, name, items, opts = {}) {
    const inner = items.map((it) => {
      const [label, value, checked] = Array.isArray(it) ? it : [it, it, false];
      return `<label class="chip ${opts.large ? "chip-lg" : ""}"><input type="${type}" name="${name}" value="${esc(value)}"${checked ? " checked" : ""}><span>${esc(label)}</span></label>`;
    }).join("");
    return `<fieldset class="choice-group" ${opts.required ? `data-required="${esc(opts.message || "Choose at least one")}"` : ""}>
      <legend>${esc(legend)}</legend><div class="chips">${inner}</div></fieldset>`;
  }

  /** Summary lines. rows = [[label, value, cls?]] ; total = [label, value] */
  function lines(rows, total) {
    return `<div class="lines">
      ${rows.map(([l, v, cls]) => `<div class="line"><span>${esc(l)}</span><span class="${cls || ""}">${esc(v)}</span></div>`).join("")}
      ${total ? `<div class="line total"><span>${esc(total[0])}</span><span>${esc(total[1])}</span></div>` : ""}
    </div>`;
  }

  /** Progress steps. steps = labels; current = 0-based index */
  function steps(labels, current) {
    return `<ol class="steps" aria-label="Progress">${labels.map((l, i) => {
      const st = i < current ? "done" : i === current ? "current" : "";
      const dot = i < current
        ? `<span class="step-dot" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17L4 12" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`
        : `<span class="step-dot" aria-hidden="true">${i + 1}</span>`;
      return `<li class="${st}"${i === current ? ' aria-current="step"' : ""}>${dot}<span>${esc(l)}${i < current ? '<span class="sr-only"> (done)</span>' : ""}</span></li>`;
    }).join("")}</ol>`;
  }

  const demoNote = (text) => `<p class="demo-note" role="note"><b>Demo:</b> ${esc(text)}</p>`;

  /* ---------------- Validation ---------------- */
  const rules = {
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Enter an email like name@example.com",
    phone: (v) => v.replace(/\D/g, "").length === 10 || "Enter a 10-digit phone number",
    password: (v) => v.length >= 8 || "Use at least 8 characters",
    positive: (v) => Number(v) > 0 || "Enter a number greater than 0",
    zip: (v) => /^\d{5}$/.test(v) || "Enter a 5-digit ZIP code",
    card: (v) => /^\d{13,19}$/.test(v.replace(/\s/g, "")) || "Enter a 13–19 digit card number",
    exp: (v) => {
      const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(v);
      if (!m || +m[1] < 1 || +m[1] > 12) return "Use MM / YY";
      const exp = new Date(2000 + +m[2], +m[1], 0);
      return exp >= new Date(2026, 11, 1) || "This card has expired";
    },
    cvc: (v) => /^\d{3,4}$/.test(v) || "Enter the 3 or 4 digit code"
  };

  function clearErrors(form) {
    form.querySelectorAll(".field-error").forEach((e) => e.remove());
    form.querySelectorAll(".invalid").forEach((e) => e.classList.remove("invalid"));
    form.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
    const sum = form.querySelector(".error-summary");
    if (sum) sum.innerHTML = "";
  }

  function addError(el, msg, list) {
    const wrap = el.closest(".field, .choice-group, .choice") || el.parentElement;
    wrap.classList.add("invalid");
    const id = "err-" + (++uid);
    const p = document.createElement("p");
    p.className = "field-error";
    p.id = id;
    p.textContent = msg;
    if (wrap.classList.contains("choice")) wrap.after(p); else wrap.appendChild(p);
    const target = el.matches("input,select,textarea") ? el : el.querySelector("input,select,textarea");
    if (target) {
      target.setAttribute("aria-invalid", "true");
      target.setAttribute("aria-describedby", id);
      if (!target.id) target.id = "fld-" + uid;
    }
    const label = (wrap.querySelector("label, legend") || {}).textContent || "This field";
    list.push({ target: target || el, msg: label.trim().replace(/\s+/g, " ") + ": " + msg });
  }

  /** Validate a form. extra(form, err) can add custom errors: err(el, msg). Returns true when valid. */
  function validate(form, extra) {
    clearErrors(form);
    const errs = [];
    form.querySelectorAll("input,select,textarea").forEach((el) => {
      if (el.disabled || el.closest("[hidden]")) return;
      if (el.type === "checkbox" || el.type === "radio") {
        if (el.required && !el.checked) addError(el, el.dataset.msg || "Please check this box", errs);
        return;
      }
      const v = el.value.trim();
      if (el.required && !v) { addError(el, "This field is required", errs); return; }
      if (v && el.dataset.rule && rules[el.dataset.rule]) {
        const r = rules[el.dataset.rule](v);
        if (r !== true) addError(el, r, errs);
      }
    });
    form.querySelectorAll("fieldset[data-required]").forEach((fs) => {
      if (fs.closest("[hidden]")) return;
      if (!fs.querySelector("input:checked")) addError(fs, fs.dataset.required, errs);
    });
    if (extra) extra(form, (el, msg) => addError(el, msg, errs));
    if (errs.length) {
      let sum = form.querySelector(".error-summary");
      if (!sum) {
        sum = document.createElement("div");
        sum.className = "error-summary";
        form.prepend(sum);
      }
      sum.setAttribute("role", "alert");
      sum.innerHTML = `<b>Please fix ${errs.length} ${errs.length === 1 ? "problem" : "problems"}:</b><ul>${errs
        .map((e, i) => `<li><a href="#" data-err="${i}">${esc(e.msg)}</a></li>`).join("")}</ul>`;
      sum.querySelectorAll("a").forEach((a) => a.addEventListener("click", (ev) => {
        ev.preventDefault();
        errs[+a.dataset.err].target.focus();
      }));
      errs[0].target.focus();
      return false;
    }
    return true;
  }

  function formData(form) {
    const out = {};
    new FormData(form).forEach((v, k) => {
      if (k in out) out[k] = [].concat(out[k], v); else out[k] = v;
    });
    return out;
  }

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  BCS.ui = { esc, icon, badge, pageHeader, field, choice, choiceGroup, chips, lines, steps, demoNote, validate, formData, toast };

  /** Route registry. Each screen file calls BCS.route("/path", "S00", params => ({title, html, init})) */
  BCS.routes = {};
  BCS.route = (path, id, render) => { BCS.routes[path] = { id, render }; };
})();
