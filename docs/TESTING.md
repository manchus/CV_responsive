# Validation

After [setup](DEPLOYMENT.md), run from the repository root.

- `npm test` launches Angular’s Karma target with Jasmine and colocated src/app/**/*.spec.ts tests. For a single run use `npm test -- --watch=false --browsers=ChromeHeadless` with Chrome available.
- `npm run build` checks production compilation, environment replacement and configured budgets. Inspect warnings. A build cannot establish runtime correctness.
- No lint or e2e target found in angular.json. The CLI scaffolding advice in README requires extra tooling for e2e.
- For Markdown, check relative targets from each file, inspect new files separately and run `git diff --check`. Untracked files are absent from ordinary Git diffs.

## Regression checks

Use isolated Firebase data and stub remote calls. Page visits may write counters.

1. Run npm start. Verify / and unknown URLs reach /resume. Switch en, fr and es. Check CV data, labels, project details and PDF output.
2. At 320px, 414×896, 991px, 992px and desktop, open and dismiss navigation, resize, check contact wrapping, language bars, focused search, chat and preferences. Verify keyboard access, contrast in both themes and no clipping at larger text sizes.
3. Filter posts, open a detail and exercise one reaction. Verify anonymous /create redirects with returnUrl, then sign in and sign out using test accounts.
4. Mock healthy and unavailable API responses. Check visibility polling, chat failures, translation and upload handling.
5. For rules work test allowed and rejected writes separately with isolated Firebase emulators or fixtures. No automated rules suite identified.
