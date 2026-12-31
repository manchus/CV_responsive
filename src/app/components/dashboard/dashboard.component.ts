import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, catchError, exhaustMap, finalize, filter, fromEvent, merge, of, startWith, switchMap, timer } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { Metrics, MetricsService } from '../../services/metrics.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private router = inject(Router);
  private service = inject(MetricsService);
  readonly refresh = new Subject<void>();
  data?: Metrics;
  error = '';
  loading = false;

  constructor() {
    inject(AuthService).isAdmin$.pipe(
      switchMap(admin => {
        if (!admin) {
          this.data = undefined;
          this.router.navigate(['/login'], { queryParams: { returnUrl: '/admin' } });
          return EMPTY;
        }
        return fromEvent(document, 'visibilitychange').pipe(
          startWith(null),
          switchMap(() => document.hidden ? EMPTY : merge(timer(0, 300000).pipe(filter(() => !this.error)), this.refresh)),
          exhaustMap(() => {
            this.loading = true;
            return this.service.read().pipe(
              catchError(err => {
                this.data = undefined;
                if ([401, 403].includes(err.status)) {
                  this.error = 'Access denied. Sign in again with the administrator account.';
                } else if (err.status === 0) {
                  this.error = 'The browser could not reach the metrics service. Check that it is running and allows ' + location.origin + ', then select Refresh.';
                } else if (err.name === 'TimeoutError') {
                  this.error = 'The metrics service took more than 12 seconds to respond. Select Refresh to try again.';
                } else {
                  this.error = 'The metrics service could not load the dashboard. Select Refresh to try again.';
                }
                return of(undefined);
              }),
              finalize(() => this.loading = false)
            );
          })
        );
      }),
      takeUntilDestroyed()
    ).subscribe(data => {
      if (data) {
        this.error = '';
        this.data = data;
      }
    });
  }

  get peak() {
    return Math.max(1, ...(this.data?.ai.recentMs ?? []));
  }

  hours(seconds: number) {
    return Math.floor(seconds / 3600) + 'h ' + Math.floor(seconds % 3600 / 60) + 'm';
  }
}
