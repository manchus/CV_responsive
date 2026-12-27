import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css',
})
export class ExperienceComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private service = inject(SharedService);

  @Input() detailsExperience: string = '';
  @Input() position: string = '';
  detailsExperiences: any[] = [];

  ngOnInit() {
    if (this.detailsExperience) {
      this.service
        .getDetailsExperience(this.detailsExperience)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((res) => (this.detailsExperiences = res));
    }
  }
}
