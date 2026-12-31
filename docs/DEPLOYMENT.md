# Environments and release

## Local

Use Node 20 as the local workflow baseline and npm. No exact runtime pin verified. Run npm ci in a fresh checkout. Obtain approved browser configuration from the maintainer before serving or building.

Both ignored files src/environments/environment.ts and src/environments/environment.prod.ts export environment. Local field names include production, backendUrl and firebase with apiKey, authDomain, databaseURL, projectId, storageBucket, messagingSenderId and appId. A separate key field appears locally. Its purpose is unverified. Never embed privileged credentials. No shell variable loader identified for the browser.

npm start selects development. Use the URL printed by the CLI. npm run watch rebuilds development bundles. npm run build selects production, replaces environment.ts with environment.prod.ts and writes under dist/responsive.

## Hosting

Set `environment.backendUrl` to `https://api.germanherrera.co` in the ignored production environment and export `backendUrl = environment.backendUrl`. Omit the local metrics override. Run `node scripts/check-tunnel.mjs` before release. The optional `--functional` flag consumes a translation and an AI request. Hosting publishes the Angular client only. Cloudflare Tunnel connects the API hostname to the Pi.

For a frontend-only release, use Node 24 and run `npm run build:hosting` and `node scripts/check-seo.mjs --online`, then `firebase deploy --config firebase.hosting.json --only hosting --project moncv-47e4d` with authorization. This publishes only dist/responsive/browser with SPA fallback. Check the public domain against the built index, localized HTML and translations. Rebuild and redeploy after publishing or editing content. The generator reads public Firestore fields. Add translated article previews to src/app/services/previews.ts or the original title and summary are used. Keep cleanUrls enabled. The default framework configuration below is separate.

1. Complete [checks](TESTING.md). Verify .firebaserc mappings and firebase.json with the owner. Two source-based Hosting entries exist, one explicit site with an index.html catch-all and us-east1 framework backend, another targeting responsive. Confirm the intended entry and framework build behavior.
2. angular.json defines an AngularFire deploy target. The local untracked .github/workflows/ci-deploy.yml describes builds on main pushes and pull requests, artifact transfer and live Hosting publication on main pushes with credentials. It references GITHUB_TOKEN and FIREBASE_SERVICE_ACCOUNT_MONCV_47E4D via FIREBASE_SA. Keep credentials in CI. Verify [I-02](KNOWN_ISSUES.md) before enabling this path.
3. Only after explicit authorization use the confirmed release path. Verify deep links, translated content and backend health. Hosting publication does not establish deployed database rules or backend version.

No verified rollback runbook. Proposed precaution — record the prior Hosting release and confirm restoration access before publishing. Handle rules, data and server rollback separately.
