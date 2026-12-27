# Known issues

Priorities are suggested. No failed remediation attempts are recorded except where noted.

| ID and status | Evidence and cause | Reproduction and next investigation |
|---|---|---|
| I-01 Rules published, login pending | Admin access requires the verified owner via Google. Previous live rules permitted unrestricted access. | Review available audit logs and data integrity. Complete Firebase Auth setup and test owner login. |
| I-02 High, build risk | .gitignore excludes both client environment files. Local ci-deploy.yml uses main while this checkout tracks master. Clean CI provisioning is unclear | Compare a clean checkout with angular.json file replacements and CI setup. Confirm branch, config injection and hosting selection before publishing |
| I-03 Medium, reported visual defects | Phone screenshot shows low contrast in the drawer. Desktop contact text previously overflowed. Earlier edits changed spacing and wrapping but no visual retest was recorded | Follow [viewport checks](TESTING.md). Inspect computed opacity, text colors, wrapping and stacking in current styles before repeating layout changes |
| I-04 Partial coverage | Guard tests cover both outcomes. | Verify the complete Google sign-in and sign-out flow after provider setup. |

## I-05 · High · Missing experience and studies in CV and generated PDFs

- Reported regression — open /resume, switch language and profile, then generate each PDF variant. Profile and skills respond, but experience and studies previously visible are missing on screen and in exports. Runtime reproduction pending.
- Expected — display localized job and education records in both outputs, with applicable job details for the selected profile.
- Verified in source — ResumeComponent and its PDF builders share experiencesFull and studies. LeftBarComponent also uses SharedService.getStudy. Both affected queries use collectionData ordered by n. Compared with 9a7ad9d, getExperienceWithDetails now applies that ordering, while getStudy already did. Profile and skills use getDocs ordered by id.
- Hypotheses — missing n fields, listener errors or denied reads. Experience also waits for every details listener. No live data or permissions checked. I-01 concerns admin writes, with no confirmed link. I-03 alone cannot explain missing PDF records.
- Investigate first — compare sidebar studies and browser errors, then compare authorized read-only counts with and without ordering per language, including nested details access. If records arrive, check component state at export time. No fix attempted.

## I-06 · Medium · AI startup request returns 404

Open production and check the AI wakeup request. MyAIService sends POST /api/ai/wakeup with status online. The external service returns HTTP 404 (Cannot POST) while GET /health returns 200. Check the backend route registration and deployed version before changing the frontend. Chat availability is unverified.
