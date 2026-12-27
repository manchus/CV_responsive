# Current state

The local introductions and profile titles match in EN, ES and FR. The production build passed and all 12 generated PDFs retained their localized titles, skills and two-page layout. Frontend deployment is pending.

Firestore owner rules published. Google login, editor access and logout verified locally. The public frontend still has three profiles. Hosting and external API unchanged.

Version 3 skills are live. The local PDF generator produced two A4 pages for each of four profiles in EN, ES and FR. Text checks covered profile paragraphs, all selected skills, job details and education. Repeat after content changes because pagination depends on text length.

2026-12-20 local snapshot · master tracking origin/master · HEAD 9a7ad9d plus substantial uncommitted work.

The CV and blog are in active maintenance. Source includes multilingual resume, PDF generation, posts, Firebase login, guarded creation, preferences and chat. Runtime availability is unverified. Latest commit added the assistant. Local edits include responsive layout, auth, rules and dependency changes. The interceptor and CI workflow are untracked.

The resume selector supports dev, db, tech and appsupport. Application Support Analyst uses profiles.appsupport in en, es and fr and an embedded PDF icon. Review the localized Firestore records before publication. The workbook warning about missing selector and image support predates this implementation.

All 12 profile and locale combinations generated PDF buffers with sample records. Title and inclusion/exclusion checks passed. Verify live content after upload. Static language-only PDFs in the sidebar are separate from the resume generator. See [issues](KNOWN_ISSUES.md) for earlier concerns.
