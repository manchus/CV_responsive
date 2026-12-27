# Dependency guide

[Manifest](../package.json) controls ranges. package-lock.json controls reproducible installs. Use npm ci with a matching pair in a clean checkout.

| Group | Role and compatibility |
|---|---|
| Angular 17, CLI and build tooling 17 | Standalone application and routing. Keep compiler-cli aligned with core and TypeScript ~5.2.2 |
| AngularFire 17 and Firebase 10 | Modular Auth and Firestore providers |
| RxJS 7.8 and zone.js 0.14 | Observable streams and Angular change detection |
| Transloco 7 | Runtime locale bundles |
| Bootstrap 5.3 and Font Awesome Free 6 | Global CSS, Bootstrap bundle and icon classes. Include dev dependencies for builds |
| pdfmake 0.2 and its typings | Browser PDF generation with bundled fonts. Earlier builds warned about CommonJS |
| Jasmine 5 and Karma 6 | Browser unit tests via Chrome launcher |

Before adding packages, check existing capabilities, peer ranges, license, bundle impact and maintenance. Explain the need, update manifest and lock together, then [validate](TESTING.md).
