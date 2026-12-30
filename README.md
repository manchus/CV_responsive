# German Herrera · Responsive portfolio

Explore a multilingual CV, project details, PDF resume, searchable blog and AI assistant. The Angular 17 client uses TypeScript, AngularFire, RxJS, Transloco and Bootstrap. Firestore stores portfolio and post data. An external API handles chat, translation, uploads and health checks.

## Quick start

1. Use Node 20 and npm in a fresh checkout. Run `npm ci`.
2. Supply the two ignored client configuration files described in [environment setup](docs/DEPLOYMENT.md). Use isolated test services for development.
3. Run `npm start` and open the printed URL. Run `npm test` with Chrome and `npm run build` for production compilation.

### Local dashboard

Run `npm run start:local` from the Angular project to start the Node API and Angular together.
The backend defaults to `~/IdeaProjects/mycv-backend/node_version`. Set `CV_BACKEND_DIR` to override it.
Use the configured backend with its dependencies, credentials and `ALLOWED_ORIGINS` including
`http://localhost:4200`. Keep its secrets outside this repository.

Open [the local dashboard](http://localhost:4200/admin) with the administrator Google account.
The API binds to 127.0.0.1 on port 31859. The launcher reuses running services and exits if both are
already running. Otherwise keep the terminal open. Ctrl+C stops only services started by this command.
The local dashboard reports this computer's metrics. `npm start` still starts Angular alone.

## Documentation

- Start with [agent instructions](AGENTS.md), [project map](docs/PROJECT_MAP.md), [current state](docs/CURRENT_STATE.md) or [handoff](docs/HANDOFF.md).
- Review [architecture](docs/ARCHITECTURE.md), [data](docs/DATABASE.md), [API](docs/API.md), [dependencies](docs/DEPENDENCIES.md) and [decisions](docs/DECISIONS.md).
- Check [testing](docs/TESTING.md), [deployment](docs/DEPLOYMENT.md), [known issues](docs/KNOWN_ISSUES.md), [roadmap](docs/ROADMAP.md) and [changelog](CHANGELOG.md).

## Angular CLI reference

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 17.0.5.

## Development server

Run `ng serve` for a dev server. The usual URL is `http://localhost:4200/`. Check the actual CLI output. The application reloads on source changes.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

No end-to-end target is configured. Using `ng e2e` requires adding a compatible testing package and target first.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
