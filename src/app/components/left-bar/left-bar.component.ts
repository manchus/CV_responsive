import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'app-left-bar',
  standalone: true,
  imports: [TranslocoModule, CommonModule, RouterLink],
  templateUrl: './left-bar.component.html',
  styleUrl: './left-bar.component.css',
})
export class LeftBarComponent {
  private destroyRef = inject(DestroyRef);
  private translocoService = inject(TranslocoService);
  private service = inject(SharedService);

  studies: any[] = [];
  currentLang: string = this.translocoService.getActiveLang();

  constructor() {
    this.translocoService.langChanges$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((lang) => {
        this.currentLang = lang;
        this.service
          .getStudy('hv_' + this.currentLang)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe((res) => (this.studies = res));
      });
  }
}
