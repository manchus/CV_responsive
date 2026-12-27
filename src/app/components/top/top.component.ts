import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { VisitCounterService } from '../../services/visit-counter.service';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { HealthCheckService } from '../../services/health-check.service';

@Component({
  selector: 'app-top',
  standalone: true,
  imports: [TranslocoModule, RouterLink, CommonModule],
  templateUrl: './top.component.html',
  styleUrl: './top.component.css',
})
export class TopComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private translocoService = inject(TranslocoService);
  private visitCounterService = inject(VisitCounterService);
  public authService = inject(AuthService);
  private healthCheckService = inject(HealthCheckService);

  visitCount: number = 0;
  currentLang: string = this.translocoService.getActiveLang();
  isServerRunning$: Observable<boolean> = this.healthCheckService.isServerRunning$;

  async ngOnInit(): Promise<void> {
    this.visitCount = await this.visitCounterService.getCounter();
    await this.visitCounterService.incrementCounter();

    this.translocoService.langChanges$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((lang) => {
        this.currentLang = lang;
      });
  }
}
