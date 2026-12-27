# Architecture

`bootstrapApplication` mounts AppComponent with appConfig. The shell owns navigation, sidebar, floating preferences, modals and assistant. Theme and font size persist in localStorage. Empty and unknown routes redirect to /resume.

```mermaid
flowchart LR
  Shell --> Router --> CV
  Router --> Blog
  Shell --> Chat
  CV --> SharedService --> Firestore
  Blog --> BlogService --> Firestore
  Blog --> AuthService --> FirebaseAuth
  Chat --> HttpClient
  Shell --> HealthCheckService --> HttpClient
  HttpClient --> Interceptor --> Backend
```

- Transloco loads UI strings from assets. CV components separately request localized Firestore paths. Check both when changing languages.
- /posts lists articles and /post/:id reads a document. /login uses a Firebase Google popup and a server-only Firestore read of adminAccess/check. /create checks administrator access via authGuard and redirects anonymous visitors to login with returnUrl. Authentication state alone does not establish an administrator role.
- Angular services expose observable data to views. Firestore calls go directly through the SDK and bypass Angular HTTP interceptors. [Rules](DATABASE.md) and server authorization must enforce writes independently of route visibility.
- [HTTP services](API.md) isolate remote operations. Keep the CV usable during API outages. Project context describes Node on Raspberry Pi, ngrok and Ollama, with possible MariaDB use. Their deployment, persistence and model selection are external and unverified.
