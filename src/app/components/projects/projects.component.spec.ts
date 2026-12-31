import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { of, throwError } from 'rxjs';
import { SharedService } from '../../services/shared.service';
import { ProjectsComponent } from './projects.component';

describe('Portfolio', () => {
  const getProjects = jasmine.createSpy('getProjects');
  beforeEach(async () => {
    getProjects.and.callFake((lang: string) => of([{nom: 'legacy'}, {caseStudy: {
      title: lang, summary: 'CV', roles: {dev: 'Angular', tech: 'Pi'}, stack: ['Firebase'],
      articles: ['cv', 'pi']
    }}]));
    await TestBed.configureTestingModule({
      imports: [ProjectsComponent, TranslocoTestingModule.forRoot({
        langs: {en: {}, es: {}, fr: {}}, translocoConfig: {defaultLang: 'en', reRenderOnLangChange: true}
      })],
      providers: [provideRouter([]), {provide: SharedService, useValue: {getProjects}}]
    }).compileComponents();
  });

  it('renders only curated projects and keeps the filter across languages', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    const el = fixture.nativeElement;
    fixture.detectChanges();
    expect(el.querySelectorAll('article').length).toBe(1);
    expect(el.querySelectorAll('footer a').length).toBe(2);
    el.querySelectorAll('button')[3].click();
    for (const lang of ['en', 'es', 'fr']) {
      TestBed.inject(TranslocoService).setActiveLang(lang);
      fixture.detectChanges();
      expect(el.querySelector('h2').textContent).toBe('hv_' + lang);
      expect(el.querySelectorAll('h3').length).toBe(1);
      expect(el.querySelector('.roles').textContent).toContain('Pi');
    }
    el.querySelectorAll('button')[2].click();
    fixture.detectChanges();
    expect(el.querySelector('article')).toBeNull();
  });

  it('shows screenshots only for HMS and cycles through the viewer', () => {
    const caseStudy = {title: 'Project', summary: 'Demo', roles: {dev: 'PHP'}, stack: []};
    getProjects.and.returnValue(of([{nom: 'CV', caseStudy}, {nom: 'HMS', caseStudy}]));
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('article app-project-gallery')).toBeTruthy();
    expect(el.querySelector('article')!.querySelector('dialog')).toBeNull();
    const previews = el.querySelectorAll<HTMLButtonElement>('.gallery button');
    expect(previews.length).toBe(4);
    previews[3].click();
    fixture.detectChanges();
    const viewer = el.querySelector('dialog')!;
    expect(viewer.open).toBeTrue();
    expect(viewer.querySelector('img')!.src).toContain('hms/login.png');
    viewer.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight'}));
    fixture.detectChanges();
    expect(viewer.querySelector('img')!.src).toContain('hms/dashboard.png');
    viewer.querySelector<HTMLButtonElement>('footer button:first-child')!.click();
    fixture.detectChanges();
    expect(viewer.querySelector('img')!.src).toContain('hms/login.png');
    const frame = viewer.querySelector('.frame')!;
    const swipe = () => {
      const point = (clientX: number) => new Touch({identifier: 1, target: frame, clientX, clientY: 100});
      frame.dispatchEvent(new TouchEvent('touchstart', {touches: [point(160)]}));
      frame.dispatchEvent(new TouchEvent('touchend', {changedTouches: [point(30)]}));
      fixture.detectChanges();
    };
    swipe();
    expect(viewer.querySelector('img')!.src).toContain('hms/dashboard.png');
    viewer.querySelector<HTMLButtonElement>('footer button:nth-child(2)')!.click();
    swipe();
    expect(viewer.querySelector('img')!.src).toContain('hms/dashboard.png');
    viewer.querySelector<HTMLButtonElement>('header button')!.click();
    expect(viewer.open).toBeFalse();
  });

  it('retries a failed read', () => {
    getProjects.and.returnValues(throwError(() => Error('offline')), of([]));
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]')).toBeTruthy();
    fixture.componentInstance.retry.next();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]')).toBeNull();
  });
});
