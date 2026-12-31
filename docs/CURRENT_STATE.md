# Current state

The preview and production build use api.germanherrera.co through Cloudflare Tunnel. Verified authenticated upload and dashboard refresh from localhost. Infrastructure checks API health every five minutes with backoff. The admin dashboard pauses after one error.

Blog publishing uses the deployed Firestore rules unchanged. Editor validation blocks invalid titles and oversized fields before writing. Four isolated tests passed and the owner confirmed publishing from the local editor.

The public infrastructure dashboard shows up to 20 browser checks and a six-node architecture diagram. Visitors can explore delivery, content, AI or translation paths without triggering those services. Admin metrics remain private.

SEO published to GitHub and Firebase Hosting at b378094. All 68 production response comparisons passed, including 39 localized pages and simulated crawler requests. All ten preview images downloaded. Platform caches and search indexing remain unverified. Rebuild after content changes as described in DEPLOYMENT.md.

HMS gallery released on Firebase Hosting through 2129d68. Production checks covered four images, desktop and mobile layouts, EN/ES/FR labels and corrected stack, zoom and keyboard navigation. Bump the translation URL version when updating dictionaries. Production build and three isolated Projects tests passed. Swipe was tested with simulated touches. The standard test compilation still encounters the missing AppComponent.title in src/app/app.component.spec.ts.

For local review run start-dashboard-local.ps1 in the Windows backend directory. It accepts http://localhost:4200 and http://localhost:4319 on 127.0.0.1:31859. The preview now measures its own translations and chat. Model calls go through the local server to the Pi. Public site traffic and Pi hardware readings are excluded.

Dashboard deployed to the Pi and Firebase Hosting. /admin and GET /api/admin/metrics require the Google owner. All 45 files and seven route checks matched. Signed-out and invalid API requests returned 401. Verified all four panels in production while signed in. The visible dashboard refreshed automatically after 30 seconds. A repeat translation added one cache hit without increasing reserved characters. Pi backup: /home/admin/nodepr/index.js.before-dashboard-20261227T131346Z.

The deployed Angular client uses Gemma 3 1B on demand and sends a Firebase ID token to the Pi upload endpoint. The live API rejects missing and invalid tokens. The owner confirmed a successful upload. Public [API limits](API.md#public-endpoint-limits) are live. Verified ngrok 429, translation caching, French inference and signed-out upload denial.

The dashboard build supersedes release `8d89c99` at https://germanherrera.co via firebase.hosting.json. The build passed. All 12 profile and language combinations displayed the expected titles and skill counts. The production French IT Support PDF had two pages.

The blog list and an article loaded. Signed-out /create redirected to Google login. Owner login and logout were tested locally. Firestore rules and the external API were unchanged by this release. See the resolved external AI wakeup 404 in [known issues](KNOWN_ISSUES.md).

Version 3 skills are live. The local PDF generator produced two A4 pages for each of four profiles in EN, ES and FR. Text checks covered profile paragraphs, all selected skills, job details and education. Repeat after content changes because pagination depends on text length.

Assistant review only. External Node index.js adds direct job counts, public city, experience, education, skill highlights and profiles in EN/ES/FR. Website languages are known. Owner reports native Spanish and certified French (listening and reading at least C1, speaking B2). English ungraded. Six language checks passed on isolated Pi candidate index.facts-31864.js. Pi candidate index.facts-review.js passed direct-cv.test.cjs and six final loopback requests after 18 initial checks. Local dashboard.test.cjs passed. SSH forwarding blocked browser verification. No production deployment. Confirm JNP start year (FR 2020 vs EN/ES 2022) before release.
Production blog at /posts uses q, category, sort=oldest and page query parameters. The list filters the existing Firestore collection read in memory. Six posts per page, three below 576 px. Blog categories.ts maps stored Spanish values to EN/ES/FR labels and search aliases. Hosting release c806de0 on master verified on germanherrera.co. All 45 files and seven routes matched. Four isolated blog tests passed. Verified desktop and mobile navigation, search, date order, reset and language switching with an active category. No database changes.
Article release fda27ec pushed to master and deployed to Firebase Hosting. Post detail estimates 200 words/minute and loads the archive once per reader session to rank up to three related posts. Sharing uses the public domain. Build and seven focused blog tests passed. Production checks matched 45 files and seven routes. Verified EN/ES/FR labels, related navigation, share destinations, Spanish summary and mobile/desktop widths.

Projects release 34cc7de is on Hosting. Firestore now features the personal website and HMS in that order. Verified both cards on germanherrera.co/projects in EN/ES/FR and all four filters and reset in English. HMS uses only the caseStudy field on existing résumé records. Its repository remains private. Local dashboard requires the Node preview on 127.0.0.1:31859.
Local startup now uses npm run start:local. Verified reuse and isolated startup of both services. See README for the backend path and ports.
