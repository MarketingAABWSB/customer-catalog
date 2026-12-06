# AWC Customer Catalog

Customer website for Azam Work Construction: CCTV, air conditioning, wiring, additional charges and quotations.

Run with Node.js 22 or later. The project has no installation dependencies.

```sh
npm run dev
```

Open http://127.0.0.1:5174. Use `npm test` to check quotation calculations and saved-draft data, and `npm run build` to validate the static website, prices, assets and image provenance.

The website files are in `dist/`. They can be served by any static web server. This repository does not contain an automatic deployment workflow or ChatGPT hosting configuration.

The catalog contains 65 CCTV models and 70 air-conditioning options, with filtering, product details, comparisons and PDF catalog downloads. Available product images are stored locally with official manufacturer source references. Wiring prices remain unset until entered in a quotation.

The catalog reuses the original AWC layout, typography and SVG icons. CCTV filters include brand counts, location, connection, type, resolution and features; quick tabs keep the original All models, Indoor, Outdoor, Solar, 4G, Dual lens and Doorbell order. Customer components use separate styles so the shared catalog appearance remains consistent.

Quotations use Jual/unit selling prices, quantities, line totals and a total. Air-conditioning quotations include the unit and basic installation labour once. Missing prices remain incomplete. All 14 additional charge options and custom items can be added directly to a quotation.

Customers can save, open and delete drafts, create a new quotation, and download quotation PDFs or text. Drafts and the current quotation are saved in the same browser using local storage. They are not synchronized between browsers or devices.

The PDF generator and font bundles are included in `dist/vendor/`, together with their license files. Supplier records, internal cost data, pricing history and private source documents are excluded.
