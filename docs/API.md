# Client HTTP contracts

Paths relative to environment.backendUrl. These describe frontend expectations. No server implementation or OpenAPI file found here.

| Client in src/app/services | Method and path | Input | Success |
|---|---|---|---|
| HealthCheckService | GET /health | None | Text, any successful response maps to true |
| MyAIService | POST /api/ai/wakeup | JSON {status: string} | Unspecified |
| MyAIService | POST /api/ai/chat | JSON {text: string, lang: string, model: string} | JSON {answer: string} |
| TranslationService | POST /api/translate | JSON {text: string, targetLang: string} | JSON {translation: string} |
| StorageService | POST /upload | Multipart file field named file | Plain text |

Health polls immediately and every ten seconds while visible. Missing base URL or request failure reports false. Other clients propagate HTTP errors to subscribers. Confirm status codes, error bodies, authorization and upload limits with the backend owner. StorageService.sendData references /api/your-endpoint as a placeholder, with no verified contract.

apiInterceptor checks the backend URL prefix and adds ngrok-skip-browser-warning for ngrok-free.app when absent. It supplies no Firebase ID token. Before adding credentials, require exact origin checks and coordinate server validation. Firebase Auth and [Firestore](DATABASE.md) use SDK operations. Transloco reads local /assets/i18n/{lang}.json.
