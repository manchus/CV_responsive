# Data model

Observed client paths and local firestore.rules define this reference. Live records, active rules and server SQL schema are unknown.

SharedService reads public trees under hv_en, hv_es and hv_fr. Each path below is relative to one language collection and ends before the document ID.

| Path | Meaning and query |
|---|---|
| profile/profile | Profile sentences ordered by id |
| skills/skill | Localized skills ordered by id |
| experiences/experience | Jobs ordered by n. Each job owns details/{detailId} with d and position |
| projects/project | Ordered by n, individual project by document ID |
| volunteering/volunteering | Ordered by n. SharedService also reads language root documents |
| studies/study | Ordered by n, including level, name, year and place |

Local rules allow admin writes of 1–30 fields to listed resume documents. Preserve ordering fields even where rules do not require them.

- BlogService uses posts/{postId}. Required fields include title (1–200), author (1–100), summary (up to 100000), isHtml boolean, lang (en/es/fr), categories (up to 20), content (up to 200 blocks), nonnegative integer likes and dislikes, createdAt and updatedAt timestamps. Creation time is immutable on admin edit. Optional id and nullable HTTP(S) imageUrl. The TS model uses Date and paragraph, image, title, quote or code blocks. Rules limit list size without validating each block.
- Legacy skills/{id} holds detail (1–500 characters). counters/visitCounter holds count. Check both SharedService and VisitCounterService before changing counting.
- These paths allow public reads. Public writes permit one reaction field increment by one or counter creation at zero and increments by one. Admin writes require Google sign-in and the verified owner email, see [I-01](KNOWN_ISSUES.md). Unmatched access defaults to deny. Realtime Database rules deny reads and writes.

firestore.indexes.json declares no composite indexes or overrides. No migration runner found. For future schema work, coordinate model, queries, rules and indexes, test old and new fixtures in isolation and agree on backup, backfill and rollback before touching data.

## Portfolio
The public /projects page uses SharedService.getProjects under hv_{en,es,fr}/projects/project, ordered by n. Keep the existing résumé fields. To feature a record add a caseStudy map in each language with title, summary, stack (string array) and roles (localized text under applicable dev, db, tech, appsupport keys). Optional site and repository use full HTTPS URLs. Optional articles contains the design and backend post IDs in that order. Removing only caseStudy hides the card. All fields are public.
