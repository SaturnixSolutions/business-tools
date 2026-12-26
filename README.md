# Business Tools

A free, open-source, privacy-first toolbox for everyday business tasks. Convert files, process images, create documents, generate codes and handle quick calculations directly in a web browser or an installable Progressive Web App (PWA).

**62 working utilities · No accounts · No backend · No file uploads · MIT license**

## Tool directory

| Category | Tools |
| --- | --- |
| Image (13) | Converter, compressor, resize, crop, rotate/flip, solid-colour background remover, ID/passport photo maker, A4 passport photo sheet, watermark, grayscale, metadata viewer, JPEG EXIF editor, metadata remover |
| PDF (14) | Images to PDF, merge, extract pages, reorder pages, delete pages, rotate pages, PDF to images, extract text, metadata viewer, metadata editor, page numbers, watermark, raster compressor, A4 text PDF creator |
| Office (13) | Excel to CSV, CSV to Excel, Excel to JSON, JSON to CSV, CSV to JSON, JSON to Excel, Word to text, text to Word, Word to PDF, PDF to Word, CSV to PDF, Excel to PDF, CSV cleaner |
| QR & Barcode (4) | QR code generator, barcode generator, image/camera scanner, vCard QR code |
| Policies (3) | Privacy policy, terms and conditions, refund/cancellation policy draft generators |
| Text & Data (7) | Word and character counter, case converter, JSON formatter/validator, Base64 codec, URL codec, duplicate line remover, whitespace cleaner |
| Calculators (8) | Profit margin/markup, target margin pricing, break-even, discount, tax-exclusive total, tax-inclusive total, service estimate, return on cost |

Use the search or category navigation to find a tool, enter the requested inputs, process the result, and download the generated file or copy its text. There are no seeded business records, dummy tools or account setup screens.

## Privacy and data handling

- Files, form values and results are processed on the device and held temporarily in memory. No server-side upload endpoint, database, authentication, analytics or third-party processing service is needed.
- Nothing is automatically saved as a business record. Download or copy the result before closing the tool, refreshing the page or navigating away. Your original files are not modified.
- The service worker caches application code and supporting assets, not uploaded files or generated documents. Offline use works after the production app has successfully cached its assets.
- Users upgrading from the previous record-management version can optionally export any existing local records before switching workflows. Existing records are not automatically deleted or migrated.
- A web host may separately log asset requests; use a trusted HTTPS origin. Review downloaded files and keep your own backups.

## Supported formats and boundaries

- Image inputs: JPEG, PNG, WebP, GIF, BMP and AVIF, subject to browser decoding support. Output JPEG/PNG/WebP; animated images become a still frame. Background removal handles a selected or corner-sampled uniform colour with optional edge-connected masking; it is not AI subject segmentation. JPEG EXIF editing supports selected printable-ASCII fields; re-encoding strips most original metadata but is not a forensic sanitization guarantee. Passport photos use adjustable dimensions/cropping and DPI; the A4 sheet has exact physical print dimensions. Verify official specifications independently and print at actual size.
- PDFs: unencrypted documents, structural page editing, metadata, text extraction and raster processing. No password bypass or OCR. Raster compression may lose selectable text, vector quality, annotations and accessibility; a smaller file is not guaranteed. Generated PDFs use a standard font and limited character coverage.
- Office: modern XLSX, DOCX, CSV and JSON. Word/PDF conversion is reflowed text; Excel/PDF creates a table from a selected sheet. This is not a full Microsoft Office rendering engine: exact layout, macros, formula recalculation, formatting and embedded objects are not preserved. CSV exports neutralize potentially executable spreadsheet formulas.
- Code scanner: supported QR and linear barcode formats from image or optional live camera. Camera and installation depend on browser/device support and secure context. Scanned links are displayed, not opened.
- Policy generators create editable Markdown drafts using the business facts supplied; they do not determine legal obligations or guarantee compliance. Review before publication. Calculators are input-based estimates.
- Typical limits: 40 MiB per file, 100 MiB per batch, 25 files, 24 megapixels per image, 150 PDF pages (30 for raster operations), 10,000 table rows, 100 columns and 250,000 cells. Device memory and document complexity may impose lower practical limits.

## Run locally

Requirements: Node.js 24+ and npm.

```bash
git clone https://github.com/SaturnixSolutions/business-tools.git
cd business-tools
npm ci
npm run dev
```

Open http://localhost:3000.

## Build and deploy

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

Production code is exported to `out/` with no server-side runtime. Serve that directory over HTTPS with a static web host. Build scripts also copy the required PDF worker, fonts, character maps and WASM assets into the export; the service worker prepares a versioned offline cache.

### GitHub Pages

Enable **Settings → Pages → Build and deployment → Source → GitHub Actions** once. The included Pages workflow builds and deploys when changes are pushed to `main`, or when manually dispatched. For a different subdirectory host, set `NEXT_PUBLIC_BASE_PATH` (e.g. `/business-tools`) during build and preview. Leave it unset for a root-hosted site or native mobile build.

### Install on desktop and mobile

Install the HTTPS website using the browser's app-install option. On iOS Safari, use Share → Add to Home Screen. Once the app finishes caching, supported tools work offline.

For optional Android and iOS native wrappers, the same source is shared through Capacitor:

```bash
npm run build
npx cap add android
# On macOS:
npx cap add ios
npm run mobile:sync
npm run mobile:android
# On macOS: npm run mobile:ios
```

Native SDKs, platform-specific permissions and signing are required separately. The repository does not include signed app-store binaries. Native WebView camera and downloads require platform/device verification; the PWA is the primary mobile experience.

## Architecture and verification

Next.js App Router, TypeScript, React, static export, Canvas, PDF.js, pdf-lib, ExcelJS, Mammoth, docx, JSZip, Papa Parse, QRCode, JsBarcode, ZXing and EXIF libraries. Tool-specific engines load on demand. The app can be self-hosted; no credentials or API keys are required.

CI runs type checking, automated validation/calculator tests and a production build on pushes and pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md) for adding tools, and [SECURITY.md](SECURITY.md) for responsible disclosure.

## License

[MIT](LICENSE). Third-party dependencies retain their respective licenses.
