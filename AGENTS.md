# Agent entry point

German Herrera’s multilingual CV and blog run as an Angular 17 standalone SPA. TypeScript, RxJS, Bootstrap, Transloco and AngularFire live here. The Node API is external. Firebase Hosting serves the client.

## Start each session

1. Read this file. Check `git status -sb`, recent path-specific history and relevant staged and unstaged diffs. Define scope and flag overlapping work.
2. Read [current state](docs/CURRENT_STATE.md) when relevant and [handoff](docs/HANDOFF.md) for a continuation.
3. Use the [map](docs/PROJECT_MAP.md) to locate code. Choose just the context needed below. Inspect implementation before editing.

| Task | Suggested context |
|---|---|
| Minor fix | Map and affected source |
| Continue | Current state and handoff |
| Frontend | Map and [architecture](docs/ARCHITECTURE.md) |
| Backend coordination | Architecture and [API](docs/API.md) |
| Data change | [Database](docs/DATABASE.md) and [decisions](docs/DECISIONS.md) |
| API change | API and all consumers |
| Dependency | [Dependencies](docs/DEPENDENCIES.md) and [testing](docs/TESTING.md) |
| Deployment | [Deployment](docs/DEPLOYMENT.md) and testing |
| Architecture | Architecture and decisions |
| Defect | [Issues](docs/KNOWN_ISSUES.md) and affected source |
| Review | Diff and relevant contract |

Prefer targeted searches, short excerpts, bounded output and incremental diffs. Skip generated output, caches, dependencies and unchanged files. Avoid bulk reading, repeated summaries and boilerplate. Expand context whenever correctness, security, testing or quality requires it. Reserve full scans for tasks that require them or unreliable docs.

## Work safely

- Follow the user's objective. Check implementation for behavior, migrations for schema evolution, manifests for requirements, tests for expectations, decisions for intent and Git for history. Investigate discrepancies and correct stale notes.
- Keep UI in `src/app/components`, data access in `src/app/services`, translations in `src/assets/i18n`. Reuse existing patterns, names and services. Follow .editorconfig, two spaces and single quotes in TS. Preserve compatibility. Justify new dependencies and changes to prior decisions. Avoid unrelated refactoring or abstraction.
- Treat browser configuration as public. Never record secrets, invent CV content or assume runtime addresses, ports or models. Verify server settings separately. Keep privileged logic outside Angular.
- Coordinate shared contracts and file ownership. Prefer separate worktrees and branches for concurrent edits. Preserve others' changes, edit only assigned paths and report ambiguous conflicts. Never use destructive Git operations, commit, push, merge or deploy without explicit authorization.

## Finish

Follow [setup](README.md) first. Use `npm start` locally. Run relevant tests, `npm run build` for compilation when applicable and configured lint checks if available. Exercise behavior and regression cases. Inspect final diff, status and documentation consistency. Report only actual checks and their limitations.

Update only affected docs. Replace stale state after meaningful changes, refresh handoff for unfinished work, append significant decisions and mark superseded ones. Track confirmed defects in issues, contract changes in API, schema in database, structure in map and meaningful user-facing changes in [changelog](CHANGELOG.md). Keep summaries short and usable without chat history.

Close with work and files changed, validation, remaining issues, decisions and next action.
