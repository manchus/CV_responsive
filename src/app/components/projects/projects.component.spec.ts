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
