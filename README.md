# AWC Customer Catalog

Customer website for Azam Work Construction: CCTV, air conditioning, wiring, additional charges and quotations.

Run with Node.js 22 or later. The project has no installation dependencies.

```sh
npm run dev
```

Open http://127.0.0.1:5174. Use `npm test` to check quotation calculations and saved-draft data, and `npm run build` to validate the static website, prices, assets and image provenance.

The website files are in `dist/`. They can be served by any static web server. This repository does not contain an automatic deployment workflow or ChatGPT hosting configuration.

The catalog contains 77 CCTV models and 70 air-conditioning options, with filtering, product details, comparisons and PDF catalog downloads. All camera and air-conditioning options have locally stored images with official manufacturer source references. Air-conditioning images illustrate the manufacturer series; generic catalog names are not treated as verified model codes.

Caj tambahan includes three component cards with labelled variation selectors: DVR/NVR recorder type, MicroSD capacity and 12V power-supply current. Price and add action follow the selected variation; the quotation uses one grouped component dropdown instead of repeated preset buttons. Changing a selector preserves focus and existing quotation lines; different variants retain distinct IDs and whole-unit quantities. Components use the supplied selling prices under Caj tambahan, followed by the existing installation and other charges. DVR/NVR models, channel counts, HDD and selling prices remain to be confirmed. The old accessory route opens Caj tambahan; the CCTV catalogue and its PDF list cameras. Tapo C410 is separate from the solar C410 KIT; C260 keeps its official 8MP/4K specification with the supplied RM290 selling price.

Wiring lists 59 services in seven groups, with 81 options across Biasa, SIRIM and Spesifikasi JKR cable choices. Search supports common Malay and English terms; category filters, sorting, 6/12/24-item pages and a selected-only view help customers find services without a continuous list. Service explanations and the TNB guide expand when needed. Keyboard focus stays in search/filter controls, paging returns to the results heading, and the skip link keeps the current route. A quotation/search shortcut appears after wiring items are selected.

Wiring also has a full pricelist PDF download with all 59 service descriptions, units, every cable grade, reference ranges and TNB guidance. It exports the complete list regardless of the current search, category, page or selected cable. The A4 PDF repeats category/table headings and keeps individual service rows together.

Wiring uses the supplied Ref 1 price list as the main basis and Ref 2 for additional services, including explicitly scoped 10-foot casing work and household installation. Cable options have separate quotation IDs, and the selected-only view includes choices in every grade. Fixed reference rates fill the quotation; ranges, starting prices and bespoke work remain pending until a selling rate is entered. Their reference-price notes are retained in the quotation and PDF. Submain cable lengths accept decimal metres. TNB application guidance links to official sources and separates contractor handling fees from official TNB charges, deposits and stamp duty. The four original wiring IDs remain available for saved drafts.

Aircond > Servis & cucian lists 45 service prices across Wall Mounted, Ceiling Exposed, Ceiling Cassette and Fan Coil Unit, using the supplied AWC catalog. Customers can add a capacity and cleaning method to a quotation and download the complete service pricelist PDF. Service rates are charged per unit without installation labour.

The catalog reuses the original AWC layout, typography and SVG icons. CCTV filters include brand counts, location, connection, type, resolution and features; quick tabs keep the original All models, Indoor, Outdoor, Solar, 4G, Dual lens and Doorbell order. Customer components use separate styles so the shared catalog appearance remains consistent.

Quotations use Jual/unit selling prices, quantities, line totals and a total. Air-conditioning quotations include the unit and basic installation labour once. Missing prices remain incomplete. All 23 component/additional-charge options and custom items can be added directly to a quotation.

Customers can save, open and delete drafts, create a new quotation, and download quotation PDFs or text. Drafts and the current quotation are saved in the same browser using local storage. They are not synchronized between browsers or devices.

Quotation references use `AWC-001`, `AWC-002` and so on, with a sequence retained in the same browser even after drafts are deleted. Refreshing or reopening a quotation keeps its reference. Earlier automatic references are converted while preserving quotation IDs and contents; staff-entered references stay editable and are retained. The numbering is not shared between devices or browsers.

The PDF generator and font bundles are included in `dist/vendor/`, together with their license files. Supplier records, internal cost data, pricing history and private source documents are excluded.
