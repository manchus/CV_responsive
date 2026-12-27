import { DestroyRef, Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject, EMPTY, Observable, fromEvent, of, timer } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class HealthCheckService {
  private http = inject(HttpClient);
  private destroyRef = inject(DestroyRef);

  private readonly healthCheckUrl = environment.backendUrl;
  private readonly serverStatus$ = new BehaviorSubject<boolean>(false);
  public readonly isServerRunning$: Observable<boolean> = this.serverStatus$.asObservable();

  constructor() {
    this.startHealthCheck();
  }

  private startHealthCheck(): void {
    fromEvent(document, 'visibilitychange')
      .pipe(
        startWith(null),
        switchMap(() =>
          document.hidden
            ? EMPTY
            : timer(0, 10000).pipe(switchMap(() => this.checkServerHealth()))
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((isRunning) => {
        this.serverStatus$.next(isRunning);
      });
  }

  private checkServerHealth(): Observable<boolean> {
    if (!this.healthCheckUrl) {
      return of(false);
    }

    return this.http
      .get(`${this.healthCheckUrl}/health`, { responseType: 'text' })
      .pipe(
        map(() => true),
        catchError(() => of(false))
      );
  }
}
