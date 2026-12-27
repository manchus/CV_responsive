import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

/**
 * Functional HTTP interceptor for requests targeting the Raspberry Pi backend.
 * - Attaches `ngrok-skip-browser-warning` only when calling an ngrok tunnel URL.
 * - Ready for Phase 3: attach a Firebase ID token here for protected admin endpoints.
 */
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const backendUrl = environment.backendUrl;
  const isBackendRequest = Boolean(backendUrl) && req.url.startsWith(backendUrl);

  if (!isBackendRequest) {
    return next(req);
  }

  let headers = req.headers;

  if (backendUrl.includes('ngrok-free.app') && !headers.has('ngrok-skip-browser-warning')) {
    headers = headers.set('ngrok-skip-browser-warning', 'true');
  }

  return next(req.clone({ headers }));
};
