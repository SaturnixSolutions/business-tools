# Business Tools

An open-source, local-first, all-in-one business workspace. Manage everyday business records and use practical calculators in a responsive website or installable Progressive Web App (PWA). All features work without a login, API key, backend, cloud database or subscription.

## What you can do

| Tool | Working functionality |
| --- | --- |
| Overview | Paid and outstanding invoice totals, recorded expenses, six-month billing activity, task and stock alerts |
| Customers | Contact directory, companies and lead/customer status |
| Suppliers | Supplier and service-provider directory, category and contact details |
| Quotations | References, pricing, validity, status, printable preview and conversion of accepted quotations to invoices |
| Invoices | Track draft, unpaid, paid and overdue invoices; print or save the invoice to PDF in a supported browser |
| Expenses | Record costs by category, amount, date and notes |
| Inventory | SKUs, quantities, unit prices and reorder alerts |
| Projects | Customer, budget, project dates, notes and progress |
| Appointments | Meeting and booking records, date, local time, notes and status |
| Tasks | Deadlines, priorities, completion and reopening |
| Notes | Searchable business notes with categories and archive status |
| Calculators | Profit margin and markup, target margin pricing, break-even, discounts, tax-exclusive and tax-inclusive totals, service estimates and return on cost |
| Data portability | Search, status filters, CSV export, JSON backup and restore, business profile and display currency |

Suitable for small retail stores, agencies, consultants, freelancers, service providers, education businesses, clubs and other organizations that need a single-device business toolkit. It is not specialized ERP, certified accounting or enterprise resource planning software.

A fresh installation starts **empty**: no fictional customers, invoices, sample records, seeded accounts or placeholder features.

## Privacy-first architecture

- Next.js App Router, TypeScript, React and a static export.
- Local storage in the browser / WebView. No external database, authentication, runtime telemetry or network API is required for workspaces.
- Responsive interface with desktop sidebar and mobile navigation.
- Versioned service worker precaches the production app shell for offline use.
- Capacitor configuration for building Android and iOS wrappers from the root static export.
- Workspace backup schema version 2 imports version 1 backups, preserving records and explicitly identifying any legacy sample workspace.

Records are **not encrypted or synchronized** between browsers or devices. Do not use a shared browser profile for confidential records. Back up regularly; clearing browser/app data can permanently erase the workspace. Changing currency affects display only, not historical monetary values. Financial calculators and printable invoices are general-purpose records, not tax or accounting compliance. The billed trend uses issue dates and excludes draft invoices, not actual cash flow. Appointments are local-time records and do not send reminders. Inventory records track manual stock counts, not automatic purchase/sales ledger movements.

## Run locally

Prerequisites: Node.js 24+ and npm.

```bash
git clone https://github.com/SaturnixSolutions/business-tools.git
cd business-tools
npm ci
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

Serve the generated `out/` directory over HTTPS. No server-side runtime or database setup is necessary. Never deploy raw customer data or backups with the code. Offline use is available after the app shell has fully cached on the device. In development, the service worker is not registered.

### GitHub Pages

The included `.github/workflows/pages.yml` builds and publishes the static PWA on pushes to `main` and on manual workflow dispatch. Enable repository **Settings → Pages → Build and deployment → Source → GitHub Actions** once before deploying. In a fork, use the same steps. The workflow reads the configured Pages base path and builds accordingly.

For another subdirectory-based static host, set `NEXT_PUBLIC_BASE_PATH` (for example, `/business-tools`) during the build, and use the same value for preview. Leave it unset when hosting at the root or generating a Capacitor mobile build.

### Install on mobile and desktop

On supported browsers, install the deployed PWA from the browser menu. iOS Safari supports Share → Add to Home Screen. The PWA works independently without an App Store account. The production website must be available through HTTPS for installation.

### Native mobile wrappers (optional)

The repository contains shared web code and Capacitor configuration, not signed app-store binaries.

```bash
npm run build
npx cap add android
# On macOS:
npx cap add ios
npm run mobile:sync
npm run mobile:android
# Or on macOS: npm run mobile:ios
```

The platform generation commands are one-time steps. After changes, run `npm run mobile:sync`. Android requires a compatible Android Studio, JDK and Android SDK; iOS requires macOS and Xcode. Choose a unique app ID before distribution. Native signing, device-specific verification and store publication are separate. Browser printing and downloading may vary in native WebViews; use the installed PWA where those capabilities are required.

## Development and verification

- `npm run typecheck` generates route types and checks TypeScript.
- `npm test` runs business logic, validation, migration, export and calculator tests using synthetic test inputs that are never loaded into the application.
- `npm run build` produces the static production assets and scoped precache manifest.

Continuous integration runs on pushes and pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md) for contributions and [SECURITY.md](SECURITY.md) for responsible reporting.

## License

[MIT](LICENSE). Anyone may use, modify and redistribute the software under the license conditions. Third-party dependencies remain under their respective licenses.
