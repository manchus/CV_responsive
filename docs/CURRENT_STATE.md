# Current state

Frontend release `8d89c99` on master is live at https://germanherrera.co via firebase.hosting.json. The build passed. All 42 hosted files and six route responses matched the build. All 12 profile and language combinations displayed the expected titles and skill counts. The production French IT Support PDF had two pages.

The blog list and an article loaded. Signed-out /create redirected to Google login. Owner login and logout were tested locally. Firestore rules and the external API were unchanged by this release. Investigate the external AI wakeup 404 in [known issues](KNOWN_ISSUES.md).

Version 3 skills are live. The local PDF generator produced two A4 pages for each of four profiles in EN, ES and FR. Text checks covered profile paragraphs, all selected skills, job details and education. Repeat after content changes because pagination depends on text length.
