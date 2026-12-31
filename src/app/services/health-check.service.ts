import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Subject, catchError, defer, exhaustMap, fromEvent, map, merge, of, shareReplay, startWith, switchMap, timer, timeout } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Probe { at: number; ms: number | null }

export function delayAfter(rows: Probe[]): number {
  if (!rows.length) return 0;
  let failures = 0;
  for (let i = rows.length - 1; i >= 0 && rows[i].ms === null; i--) failures++;
  return failures >= 3 ? Infinity : failures ? 30 * 60000 : 5 * 60000;
}

@Injectable({ providedIn: 'root' })
export class HealthCheckService {
  private http = inject(HttpClient);
  private manual = new Subject<void>();
  private rows: Probe[] = [];
  private next = 0;

  retry() {
    this.manual.next();
  }

  // Only the public dashboard subscribes. Keep cooldowns across route changes.
  readonly samples$ = defer(() => fromEvent(document, 'visibilitychange').pipe(
    startWith(null),
    switchMap(() => document.hidden ? EMPTY : merge(
      timer(0, 60000).pipe(map(() => false)), this.manual.pipe(map(() => true))
    )),
    exhaustMap(manual => {
      const now = Date.now();
      if (manual ? now - (this.rows.at(-1)?.at ?? 0) < 60000 : now < this.next) return EMPTY;
      const start = performance.now();
      this.next = now + 60000;
      return this.http.get(environment.backendUrl + '/health', { responseType: 'text' }).pipe(
        timeout(8000),
        map(body => body.trim() === 'OK' ? Math.round(performance.now() - start) : null),
        catchError(() => of(null)),
        map(ms => {
          this.rows = [...this.rows.slice(-19), { at: Date.now(), ms }];
          this.next = now + delayAfter(this.rows);
          return this.rows;
        })
      );
    }),
    startWith(this.rows)
  )).pipe(shareReplay({ bufferSize: 1, refCount: true }));
}
