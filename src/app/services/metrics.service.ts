import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { defer, switchMap, timeout } from 'rxjs';
import { monitoredApi } from './monitored-api';
import { AuthService } from './auth.service';

export interface Metrics {
  startedAt: string;
  sampledAt: string;
  busy: boolean;
  cacheHits: number;
  translation: { day: string; used: number; limit: number };
  blocked: { translation: number; chat: number; wakeup: number; access: number };
  ai: { completed: number; direct: number; failed: number; lastMs: number | null; totalMs: number; recentMs: number[] };
  system: {
    device: string; cpuPercent: number | null; temperatureC: number | null;
    memoryUsed: number; memoryTotal: number; diskUsed: number; diskTotal: number;
    uptimeSeconds: number;
  };
}

@Injectable({ providedIn: 'root' })
export class MetricsService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  read() {
    return defer(() => this.auth.getIdToken()).pipe(
      switchMap(token => {
        if (!token) throw new Error('Sign in required');
        return this.http.get<Metrics>(monitoredApi + '/api/admin/metrics', {
          headers: { Authorization: 'Bearer ' + token },
        });
      }),
      timeout(12000)
    );
  }
}
