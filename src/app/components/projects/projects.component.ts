import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { projects } from '../../services/previews';
import { SeoService } from '../../services/seo.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { catchError, combineLatest, defer, map, of, startWith, Subject, switchMap } from 'rxjs';
import { SharedService } from '../../services/shared.service';
import { ProjectGalleryComponent } from './project-gallery.component';

const roles = ['dev', 'db', 'tech', 'appsupport'] as const;
type Role = typeof roles[number];
interface CaseStudy {
  slug?: string;
  projectName?: string;
  title: string;
  summary: string;
  stack: string[];
  roles: Partial<Record<Role, string>>;
  repository?: string;
  site?: string;
  articles?: string[];
}

@Component({
  standalone: true,
  imports: [AsyncPipe, RouterLink, TranslocoModule, ProjectGalleryComponent],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.css']
})
export class ProjectsComponent {
  private readonly service = inject(SharedService);
  readonly slug = inject(ActivatedRoute).snapshot.paramMap.get('slug');
  private seo = inject(SeoService);
  readonly roles = roles;
  selected: Role | 'all' = 'all';
  readonly retry = new Subject<void>();
  readonly state$ = combineLatest([
    inject(TranslocoService).langChanges$, this.retry.pipe(startWith(undefined))
  ]).pipe(
    switchMap(([lang]) => defer(() => this.service.getProjects('hv_' + lang)).pipe(
      map(rows => ({
        status: 'ready',
        projects: rows.filter(row => {
          const p = row.caseStudy;
          return p?.title && p.summary && p.roles && Array.isArray(p.stack);
        }).map(row => ({ ...row.caseStudy, slug: projects[row.n], projectName: row.nom } as CaseStudy))
      })),
      map(state => {
        const item = state.projects.find(p => p.slug === this.slug);
        if (this.slug && item) this.seo.update('projects/' + this.slug, lang, item.title, item.summary);
        return state;
      }),
      startWith({ status: 'loading', projects: [] as CaseStudy[] }),
      catchError(() => of({ status: 'error', projects: [] as CaseStudy[] }))
    ))
  );

  visible(projects: CaseStudy[]) {
    if (this.slug) return projects.filter(p => p.slug === this.slug);
    const filter = this.selected;
    return filter === 'all' ? projects : projects.filter(p => p.roles[filter]);
  }
}
