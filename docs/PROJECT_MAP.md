# Source map

Paths below start in `src/` unless indicated.

| Start here | Follow to |
|---|---|
| index.html → main.ts | app/app.config.ts registers providers, app/app.component.* owns shell and outlet |
| app/app.routes.ts | Lazy components under app/components, create and admin use app/auth.guard.ts |
| app/components/dashboard | Owner monitoring view at /admin → services/metrics.service.ts → external Node /api/admin/metrics |
| app/components/top, left-bar | Navigation, mobile drawer, profile and contact panel. Check styles.css and component CSS together |
| app/components/resume, resume/experience | CV sections, detail views and PDF logic → shared.service.ts |
| app/components/blog | post-list, post-detail and create-post → blog.service.ts and models/post.model.ts under app. login → auth.service.ts |
| app/components/ai-agent | Chat → my-ai.service.ts |
| app/services | [Firestore paths](DATABASE.md), auth, visit counting and [HTTP clients](API.md) → app/interceptors/api.interceptor.ts for HTTP |
| app/transloco-loader.ts | assets/i18n language JSON. assets/img and assets/pdf hold static media |
| environments | Ignored client settings, see [setup](DEPLOYMENT.md) |

At root, angular.json defines targets, package.json defines scripts, tsconfig files govern compilation and firebase.json selects rules, indexes and hosting. Tests sit beside source. See [validation](TESTING.md).

Localized URLs use /en, /es or /fr before public paths. See services/previews.ts for preview copy and project slugs, services/seo.service.ts for browser metadata and scripts/seo.mjs for Hosting HTML.

Portfolio at /projects → src/app/components/projects, SharedService.getProjects and [Firestore schema](DATABASE.md).

Public /infrastructure → components/infrastructure and services/health-check.service.ts. Browser checks use GET /health and a single-document public posts query. Keep /admin separate.
The HMS card uses project-gallery.component, local PNGs in src/assets/img/projects/hms and portfolio.gallery labels in each translation file.
