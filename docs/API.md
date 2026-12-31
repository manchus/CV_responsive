# Client HTTP contracts

Paths relative to environment.backendUrl. The external Node backend selects the model. POST /api/ai/wakeup acknowledges older clients without loading Ollama. GET also acknowledges without starting inference. Chat can return 400 for invalid input, 429 while busy, 503 for service errors or 504 after 80 seconds.

| Client in src/app/services | Method and path | Input | Success |
|---|---|---|---|
| HealthCheckService | GET /health | None | Text, any successful response maps to true |
| MetricsService | GET /api/admin/metrics | Firebase ID token as Bearer authorization, same verified Google owner as uploads | Private no-store JSON. See Metrics in metrics.service.ts for fields |
| MyAIService | POST /api/ai/chat | JSON {text: string, lang: string, model: "gemma3:1b"} | JSON with a nonempty string answer. Local client times out after 90 seconds. |
| TranslationService | POST /api/translate | JSON {text: string, targetLang: string} | JSON {translation: string} |
| StorageService | POST /upload | Firebase ID token as Bearer authorization, one multipart file named file, JPEG/PNG/GIF/WebP up to 5 MiB | Plain text public URL |

The Pi checks token revocation, Google provider, verified email and owner identity before parsing the file. Missing or rejected credentials return 401, other identities 403, malformed submissions 400, oversized files 413 and unsupported signatures 415. The server chooses a unique posts/ object name. Storage rules allow public reads and deny direct client writes.

Health polls immediately and every ten seconds while visible. Missing base URL or request failure reports false. Other clients propagate HTTP errors to subscribers. Confirm status codes, error bodies, authorization and upload limits with the backend owner. StorageService.sendData references /api/your-endpoint as a placeholder, with no verified contract.

apiInterceptor checks the backend URL prefix and adds ngrok-skip-browser-warning for ngrok-free.app when absent. It supplies no Firebase ID token. Before adding credentials, require exact origin checks and coordinate server validation. Firebase Auth and [Firestore](DATABASE.md) use SDK operations. Transloco reads local /assets/i18n/{lang}.json.


## Dashboard metrics

The optional development metricsUrl overrides backendUrl for dashboard, chat and translation together via monitored-api.ts. Use start-dashboard-local.ps1 on Windows. Its loopback-only CV_PREVIEW_RELAY forwards model questions and language to the Pi via ngrok. Direct profile and employment answers use the local backend and are counted separately from model timings. Translation uses the local Google configuration and a separate daily counter. Never point metricsUrl at an untrusted server. Production uses backendUrl.

The visible admin page refreshes every five minutes and pauses on error until manual refresh. CPU samples cover five seconds. Memory uses available memory on Linux. Disk refers to the backend filesystem. Temperature may be unavailable. AI latency measures successful model-backed requests including context lookup, excluding static answers and network transit. The last 20 timings, aggregate failures, cache hits and blocked requests reset on backend restart. Blocked counts include 429 responses and access denials (401/403). The daily UTC translation reservation survives restart. No visitor data is returned.

## Public endpoint limits

The single Node process trusts one loopback proxy hop from ngrok. IPv6 visitors share a /64. Limits apply per visitor and across all visitors in rolling windows. A 429 response includes Retry-After in seconds.

| Route | Per visitor | Global |
|---|---|---|
| Translation | 12/min | 60/min |
| Chat | 6/min | 30/min |
| Model inference within chat | 10/10 min | 30/10 min |
| Wakeup GET and POST combined | 3/min | 15/min |

One inference and three unique translations can run concurrently. Translation accepts one nonblank string of at most 5,000 Unicode code points and en, es or fr. Duplicate requests share pending work. Up to 256 successful translations are cached for one hour. Cache and rolling windows reset on restart. TRANSLATION_DAILY_CHARS defaults to 15000. Uncached attempts reserve characters before calling Google, including failed attempts. The UTC daily count survives restarts in .translation-usage.json beside index.js. This is an application guard, not a Google billing cap.
