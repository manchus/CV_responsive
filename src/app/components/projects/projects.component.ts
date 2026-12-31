import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { catchError, combineLatest, defer, map, of, startWith, Subject, switchMap } from 'rxjs';
import { SharedService } from '../../services/shared.service';
import { ProjectGalleryComponent } from './project-gallery.component';

const roles = ['dev', 'db', 'tech', 'appsupport'] as const;
type Role = typeof roles[number];
interface CaseStudy {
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
        }).map(row => ({ ...row.caseStudy, projectName: row.nom } as CaseStudy))
      })),
      startWith({ status: 'loading', projects: [] as CaseStudy[] }),
      catchError(() => of({ status: 'error', projects: [] as CaseStudy[] }))
    ))
  );

  visible(projects: CaseStudy[]) {
    const filter = this.selected;
    return filter === 'all' ? projects : projects.filter(p => p.roles[filter]);
  }
}
