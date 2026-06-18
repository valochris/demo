/* ============================================================
   Proposal Generator — pressure washing edition
   Pure vanilla JS, no dependencies. State lives in the form;
   every input re-renders the live proposal preview.
   ============================================================ */

// Predetermined service catalog. `unit` is just a label; `qty` defaults to 1.
const SERVICES = [
  { id: "house_soft",   name: "House Soft Washing",            desc: "Low-pressure soft wash of siding, eaves & trim",            price: 350, unit: "job" },
  { id: "driveway",     name: "Driveway & Sidewalk Cleaning",  desc: "Surface-cleaned concrete, oil-spot treatment",              price: 175, unit: "job" },
  { id: "deck_patio",   name: "Deck / Patio Cleaning",         desc: "Wood or concrete, includes pre-treatment",                  price: 200, unit: "job" },
  { id: "roof",         name: "Roof Soft Washing",             desc: "Algae & black-streak removal, shingle-safe mix",            price: 450, unit: "job" },
  { id: "fence",        name: "Fence Cleaning",                desc: "Per 100 linear ft of wood or vinyl fencing",                price: 120, unit: "100 ft" },
  { id: "gutter",       name: "Gutter Exterior Brightening",   desc: "Removes oxidation & tiger-striping on gutter faces",        price: 110, unit: "job" },
  { id: "patio_furn",   name: "Patio Furniture Cleaning",      desc: "Set of outdoor furniture, hand-detailed",                   price: 75,  unit: "set" },
  { id: "commercial",   name: "Commercial Building Wash",      desc: "Storefront / multi-story exterior, per 1,000 sq ft",        price: 400, unit: "1k sqft" },
  { id: "parking",      name: "Parking Lot / Garage Cleaning", desc: "Hot-water surface cleaning, per 1,000 sq ft",               price: 250, unit: "1k sqft" },
  { id: "dumpster",     name: "Dumpster Pad Degreasing",       desc: "Hot water + degreaser, deodorizing rinse",                  price: 150, unit: "pad" },
  { id: "graffiti",     name: "Graffiti Removal",              desc: "Solvent-assisted removal, per affected area",               price: 225, unit: "area" },
  { id: "rust",         name: "Rust / Fertilizer Stain Removal",desc: "Specialty stain treatment for concrete & masonry",         price: 175, unit: "job" },
];

const DEFAULT_TERMS =
`• A 25% deposit is due upon acceptance; the remaining balance is due on completion.
• Pricing is valid for 30 days from the proposal date and assumes a working water source on site.
• We carry full general liability insurance; certificate available on request.
• Heavy staining, oxidation, or organic growth may require additional treatments quoted separately.
• Customer to ensure clear access to all work areas and to remove or secure fragile items.
• 100% satisfaction guarantee — we will re-clean any area not done to your satisfaction within 7 days.`;

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const form = $("#proposalForm");

const fmt = (n) =>
  (isFinite(n) ? n : 0).toLocaleString("en-US", { style: "currency", currency: "USD" });

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- Build the service checklist ----------
function buildServiceList() {
  const wrap = $("#serviceList");
  wrap.innerHTML = SERVICES.map((s) => `
    <label class="service-item" data-id="${s.id}">
      <input type="checkbox" class="svc-on" data-id="${s.id}" />
      <span>
        <span class="svc-name">${esc(s.name)}</span><br />
        <span class="svc-desc">${esc(s.desc)} · per ${esc(s.unit)}</span>
      </span>
      <input type="number" class="qty-input" data-id="${s.id}" data-field="qty" value="1" min="0" step="1" title="Quantity" />
      <input type="number" class="price-input" data-id="${s.id}" data-field="price" value="${s.price}" min="0" step="0.01" title="Unit price" />
    </label>
  `).join("");
}

// Add a custom line item that behaves like a catalog service.
function addCustomItem(name, price) {
  const id = "custom_" + Date.now();
  const wrap = $("#serviceList");
  const el = document.createElement("label");
  el.className = "service-item on";
  el.dataset.id = id;
  el.innerHTML = `
    <input type="checkbox" class="svc-on" data-id="${id}" checked />
    <span>
      <span class="svc-name">${esc(name)}</span><br />
      <span class="svc-desc">Custom line item</span>
    </span>
    <input type="number" class="qty-input" data-id="${id}" data-field="qty" value="1" min="0" step="1" />
    <input type="number" class="price-input" data-id="${id}" data-field="price" value="${Number(price) || 0}" min="0" step="0.01" />`;
  wrap.appendChild(el);
  // remember the name for rendering
  customNames[id] = name;
  render();
}
const customNames = {};

// ---------- Collect selected line items ----------
function selectedItems() {
  const items = [];
  $$(".svc-on").forEach((cb) => {
    if (!cb.checked) return;
    const id = cb.dataset.id;
    const row = cb.closest(".service-item");
    const qty = parseFloat($(`.qty-input[data-id="${CSS.escape(id)}"]`).value) || 0;
    const price = parseFloat($(`.price-input[data-id="${CSS.escape(id)}"]`).value) || 0;
    const cat = SERVICES.find((s) => s.id === id);
    items.push({
      name: cat ? cat.name : customNames[id] || "Custom item",
      desc: cat ? cat.desc : "",
      qty, price, total: qty * price,
    });
    row.classList.add("on");
  });
  // toggle highlight off for unchecked
  $$(".service-item").forEach((r) => {
    const cb = $(".svc-on", r);
    r.classList.toggle("on", cb.checked);
  });
  return items;
}

// ---------- Render the proposal ----------
function render() {
  const d = Object.fromEntries(new FormData(form).entries());
  const accent = d.accent || "#0b6fb8";
  document.documentElement.style.setProperty("--accent", accent);

  const items = selectedItems();
  const subtotal = items.reduce((a, it) => a + it.total, 0);
  const discount = parseFloat(d.discount) || 0;
  const taxable = form.querySelector('[name="taxable"]').checked;
  const taxRate = parseFloat(d.taxRate) || 0;
  const taxedBase = Math.max(subtotal - discount, 0);
  const tax = taxable ? taxedBase * (taxRate / 100) : 0;
  const grand = taxedBase + tax;

  const budget = parseFloat(d.budget) || 0;
  let budgetNote = "";
  if (budget > 0) {
    if (grand > budget) {
      budgetNote = `<div class="p-budget-note over">Quote is ${fmt(grand - budget)} above the stated budget of ${fmt(budget)}.</div>`;
    } else {
      budgetNote = `<div class="p-budget-note under">Within the stated budget of ${fmt(budget)} (${fmt(budget - grand)} to spare).</div>`;
    }
  }

  const fmtDate = (v) =>
    v ? new Date(v + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—";

  const rows = items.length
    ? items.map((it) => `
        <tr>
          <td>
            <div class="p-item-name">${esc(it.name)}</div>
            ${it.desc ? `<div class="p-item-desc">${esc(it.desc)}</div>` : ""}
          </td>
          <td class="ctr">${it.qty}</td>
          <td class="num">${fmt(it.price)}</td>
          <td class="num">${fmt(it.total)}</td>
        </tr>`).join("")
    : `<tr><td colspan="4" class="empty-services">No services selected yet — check items in the form to populate this table.</td></tr>`;

  const clientLines = [
    d.clientName && `<div class="line strong">${esc(d.clientName)}</div>`,
    d.clientCompany && `<div class="line">${esc(d.clientCompany)}</div>`,
    d.clientAddress && `<div class="line">${esc(d.clientAddress)}</div>`,
    d.clientPhone && `<div class="line">${esc(d.clientPhone)}</div>`,
    d.clientEmail && `<div class="line">${esc(d.clientEmail)}</div>`,
  ].filter(Boolean).join("") || `<div class="line" style="color:#98a2b3">Client details appear here</div>`;

  $("#proposal").innerHTML = `
    <div class="p-head">
      <div>
        <h1 class="p-biz-name">${esc(d.bizName) || "Your Business"}</h1>
        ${d.bizTagline ? `<p class="p-tagline">${esc(d.bizTagline)}</p>` : ""}
      </div>
      <div class="p-biz-contact">
        ${d.bizAddress ? `${esc(d.bizAddress)}<br />` : ""}
        ${d.bizPhone ? `<strong>P:</strong> ${esc(d.bizPhone)}<br />` : ""}
        ${d.bizEmail ? `<strong>E:</strong> ${esc(d.bizEmail)}<br />` : ""}
        ${d.bizWeb ? `${esc(d.bizWeb)}<br />` : ""}
        ${d.bizLicense ? `<span style="color:#98a2b3">${esc(d.bizLicense)}</span>` : ""}
      </div>
    </div>

    <div class="p-title">Service Proposal</div>
    <div class="p-meta">
      <span><b>Proposal #:</b> ${esc(d.proposalNo) || "—"}</span>
      <span><b>Date:</b> ${fmtDate(d.proposalDate)}</span>
      <span><b>Valid until:</b> ${fmtDate(d.validUntil)}</span>
      ${d.startWindow ? `<span><b>Est. start:</b> ${esc(d.startWindow)}</span>` : ""}
    </div>

    <div class="p-cols">
      <div class="p-col">
        <h3>Prepared For</h3>
        ${clientLines}
      </div>
      <div class="p-col">
        <h3>Service Location</h3>
        <div class="line">${esc(d.clientAddress) || "—"}</div>
      </div>
    </div>

    ${d.projectDesc ? `
      <div class="p-section-title">Project Overview</div>
      <div class="p-desc">${esc(d.projectDesc)}</div>` : ""}

    <div class="p-section-title">Scope of Work &amp; Pricing</div>
    <table class="p-table">
      <thead>
        <tr><th>Service</th><th class="ctr">Qty</th><th class="num">Unit Price</th><th class="num">Amount</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="p-totals">
      <div class="row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
      ${discount > 0 ? `<div class="row"><span>Discount</span><span>− ${fmt(discount)}</span></div>` : ""}
      ${taxable ? `<div class="row"><span>Sales Tax (${taxRate}%)</span><span>${fmt(tax)}</span></div>` : ""}
      <div class="row grand"><span>Total</span><span>${fmt(grand)}</span></div>
      ${budgetNote}
    </div>

    <div class="p-terms">
      <div class="p-section-title">Terms &amp; Conditions</div>
      <p>${esc(d.terms)}</p>
    </div>

    ${d.notes ? `<div class="p-note">${esc(d.notes)}</div>` : ""}

    <div class="p-sign">
      <div class="box"><div class="sig-line">Client signature &amp; date</div></div>
      <div class="box"><div class="sig-line">${esc(d.bizName) || "Company"} representative</div></div>
    </div>

    <div class="p-foot">
      ${esc(d.bizName) || "Your Business"} · ${esc(d.bizCity) || ""} ${d.bizPhone ? "· " + esc(d.bizPhone) : ""} ${d.bizEmail ? "· " + esc(d.bizEmail) : ""}
    </div>
  `;
}

// ---------- Defaults / sample / reset ----------
function pad(n) { return String(n).padStart(2, "0"); }
function isoDate(dt) { return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`; }

function setDefaults() {
  const today = new Date();
  const valid = new Date(today); valid.setDate(valid.getDate() + 30);
  form.proposalDate.value = isoDate(today);
  form.validUntil.value = isoDate(valid);
  form.proposalNo.value = "PW-" + today.getFullYear() + "-" + String(Math.floor(Math.random() * 9000) + 1000);
  if (!form.terms.value.trim()) form.terms.value = DEFAULT_TERMS;
}

function loadSample() {
  form.clientName.value = "Jane Whitfield";
  form.clientCompany.value = "Whitfield Property Group";
  form.clientPhone.value = "(972) 555-0142";
  form.clientEmail.value = "jane@whitfieldpg.com";
  form.clientAddress.value = "5678 Oak Lawn Ave, Dallas, TX 75219";
  form.projectDesc.value =
    "Exterior cleaning of a two-story residence (~2,400 sq ft) plus driveway and rear patio. " +
    "North-facing siding shows moderate algae growth. Driveway has two oil stains near the garage. " +
    "Goal is to refresh curb appeal ahead of listing the property.";
  // tick a few services
  ["house_soft", "driveway", "deck_patio", "fence"].forEach((id) => {
    const cb = $(`.svc-on[data-id="${id}"]`);
    if (cb) cb.checked = true;
  });
  const fenceQty = $('.qty-input[data-id="fence"]');
  if (fenceQty) fenceQty.value = 2;
  form.budget.value = 900;
  render();
}

// ---------- Wire up events ----------
function init() {
  buildServiceList();
  setDefaults();

  form.addEventListener("input", render);
  form.addEventListener("change", render);

  $("#addCustom").addEventListener("click", () => {
    const name = $("#customName").value.trim();
    const price = $("#customPrice").value;
    if (!name) { $("#customName").focus(); return; }
    addCustomItem(name, price);
    $("#customName").value = "";
    $("#customPrice").value = "";
  });

  $("#printBtn").addEventListener("click", () => window.print());
  $("#loadSample").addEventListener("click", loadSample);
  $("#resetBtn").addEventListener("click", () => {
    if (!confirm("Clear all fields and start over?")) return;
    form.reset();
    buildServiceList();
    setDefaults();
    render();
  });

  render();
}

document.addEventListener("DOMContentLoaded", init);
