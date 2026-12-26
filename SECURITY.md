# Security and privacy

Report suspected vulnerabilities using GitHub's private vulnerability reporting feature if it is enabled. If it is unavailable, open an issue requesting a private reporting contact, without posting exploit details, secret material, or private records.

Include the version/commit, affected feature, impact and minimal reproduction using synthetic data. Never test against another person's data or device without permission.

## Data model

Business Tools does not require an account, backend or external database. Workspace records are stored in the browser or WebView local storage. Anyone with access to that browser profile or device may access that data. This is not encrypted storage or a multi-user access-control system. Clearing browser or app data can permanently remove records. Export backups regularly and protect those files.

The application has no runtime advertising, telemetry, analytics, or data-upload service. A hosting provider may separately log web requests. Use HTTPS and install only from an origin you trust. Review dependencies before distributing forks.

This repository is not a certified accounting, tax, payroll, healthcare, or financial compliance product.
