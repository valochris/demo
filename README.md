# Proposal Generator

A simple, self-contained web app for generating professional service proposals —
built for a pressure washing business but easily adapted to any service trade.

No server, no build step, no dependencies. Just open it in a browser.

## Features

- **Editable business profile** — name, tagline, contact info, license/insurance, accent color.
- **Client details** — name, company, contact info, service address.
- **Job information** — proposal number, date, valid-until date, estimated start window, and a free-form project description.
- **Predetermined services with prices** — a checklist of common pressure-washing services (house soft wash, driveway, roof, fence, commercial, etc.). Tick what applies and adjust quantity or unit price inline.
- **Custom line items** — add anything not in the catalog.
- **Pricing & budget** — discount, sales tax (defaults to Dallas-area 8.25%), and an optional client budget that flags whether the quote is over or under.
- **Editable terms & closing note** — pre-filled with sensible defaults.
- **Live preview** — the proposal updates as you type.
- **Print / Save as PDF** — one click opens the browser print dialog; choose "Save as PDF" for a clean, letter-sized document with no app chrome.

## Usage

1. Open `index.html` in any modern browser (double-click it, or serve the folder).
2. Fill in your business details (they're pre-filled with placeholders — edit to match).
3. Enter the client and job details.
4. Check the services you're quoting and tweak quantities/prices.
5. Click **Print / Save as PDF** to produce the final proposal.

Tip: click **Load sample** to see a fully populated example.

## Customizing the service catalog

Edit the `SERVICES` array near the top of `app.js`. Each entry looks like:

```js
{ id: "driveway", name: "Driveway & Sidewalk Cleaning", desc: "...", price: 175, unit: "job" }
```

Change prices, add services, or rename them — the form and proposal rebuild automatically.

## Files

| File         | Purpose                                  |
|--------------|------------------------------------------|
| `index.html` | Markup: the form and the proposal layout |
| `styles.css` | All styling, including print rules       |
| `app.js`     | Service catalog, state, and rendering    |
