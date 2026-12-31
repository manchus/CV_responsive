import { Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  standalone: true,
  selector: 'app-project-gallery',
  imports: [TranslocoModule],
  templateUrl: './project-gallery.component.html',
  styleUrl: './project-gallery.component.css'
})
export class ProjectGalleryComponent {
  readonly slides = ['dashboard', 'patients', 'mobile', 'login'].map(key => ({
    src: 'assets/img/projects/hms/' + key + '.png',
    label: 'portfolio.gallery.' + key
  }));
  index = 0;
  zoomed = false;
  private start?: Touch;

  select(index: number, frame: HTMLElement) {
    this.index = (index + this.slides.length) % this.slides.length;
    this.zoomed = false;
    this.start = undefined;
    frame.scrollTo(0, 0);
  }

  begin(event: TouchEvent) {
    this.start = !this.zoomed && event.touches.length === 1 ? event.touches[0] : undefined;
  }

  swipe(event: TouchEvent, frame: HTMLElement) {
    const start = this.start;
    this.start = undefined;
    if (!start || event.touches.length || this.zoomed) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) {
      this.select(this.index + (dx < 0 ? 1 : -1), frame);
    }
  }
}
