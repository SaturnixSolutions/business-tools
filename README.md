# Business Tools

A single, mobile-first workspace for small businesses. Built with Next.js App Router, React, TypeScript and Capacitor. Install the web app as a PWA, or build Android and iOS wrappers from the same exported UI.

## Features

- Dashboard: paid and outstanding invoice totals, recorded expenses, billed vs expense trend, open tasks and stock alerts.
- Customers: add/edit/delete contacts, company and lifecycle status.
- Invoices: track draft, unpaid, paid and overdue invoices (not a tax invoice generator).
- Expenses: categorize and track business costs.
- Inventory: product SKUs, stock counts, unit prices and low-stock alerts.
- Tasks: priorities, dates and statuses.
- Search, filters, per-module CSV export, workspace JSON backup/restore, demo mode and local data persistence.

## Run the website

Requires Node.js 24+ and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. For production:

```bash
npm run build
npm run preview
```

The build produces a static `out/` directory, including a versioned service worker that precaches the app shell. Deploy it to any HTTPS static host, at the domain root. On supported browsers, install from the browser menu; iOS Safari uses Share → Add to Home Screen. Offline use is available after the production app has successfully loaded and cached its assets. Development mode does not register the service worker.

## Build mobile app (Android / iOS)

```bash
npm ci
npm run build
npx cap add android
npx cap add ios   # on macOS
npm run mobile:sync
npm run mobile:android
# or, on macOS with Xcode:
npm run mobile:ios
```

Run `cap add` only once per native platform, then use `npm run mobile:sync` after web changes. Android requires Android Studio and an appropriate Android SDK/JDK; iOS requires macOS and Xcode. Configure your own unique app identifier in `capacitor.config.ts` before distributing a native build. Native signing, store accounts, production packaging and publishing are separate steps.

## Data and limitations

This is a functional, local-first MVP, not a multi-user production SaaS. On first launch it contains no real business records; the demo button loads fictional examples. Data is stored in browser/WebView local storage, not sent to a server. Each device or browser has separate data. Export JSON backups regularly, especially before clearing browser/app data. Do not enter sensitive business data on a shared device; there is no authentication, encryption at rest, cloud sync, accounting compliance or server-side backup. Currency settings are formatting only; the app does not convert historical amounts. Invoice totals are tracking values, not a tax or accounting statement.

## Verification

```bash
npm run typecheck
npm test
npm run build
```

GitHub Actions runs these checks for pushes to main and pull requests.

## Next phase

Add a secure database + account authentication, tenant-based access control, audited server-side transactions, cross-device synchronization, encrypted backups, tax-compliant invoice generation and production mobile signing.
