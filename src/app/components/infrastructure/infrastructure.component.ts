import { AsyncPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Firestore, collection, getDocsFromServer, limit, query } from '@angular/fire/firestore';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { EMPTY, catchError, exhaustMap, from, fromEvent, map, of, startWith, switchMap, timeout, timer } from 'rxjs';
import { HealthCheckService, delayAfter } from '../../services/health-check.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, DatePipe, DecimalPipe, RouterLink, TranslocoModule],
  templateUrl: './infrastructure.component.html',
  styleUrl: './infrastructure.component.css'
})
export class InfrastructureComponent {
  readonly clock = timer(0, 1000).pipe(map(() => Date.now()));
  readonly health = inject(HealthCheckService);
  readonly samples = this.health.samples$.pipe(map(rows => ({
    rows, paused: delayAfter(rows) === Infinity, latest: rows.at(-1), passed: rows.filter(row => row.ms !== null).length,
    peak: Math.max(1, ...rows.map(row => row.ms ?? 0))
  })));
  private posts = query(collection(inject(Firestore), 'posts'), limit(1));
  readonly database = fromEvent(document, 'visibilitychange').pipe(
    startWith(null),
    switchMap(() => document.hidden ? EMPTY : timer(0, 60000).pipe(
      exhaustMap(() => from(getDocsFromServer(this.posts)).pipe(
        timeout(9000), map(() => true), catchError(() => of(false)),
        map(ok => ({ ok, at: Date.now() }))
      ))
    ))
  );
  readonly nodes = [
    { id: 'hosting', name: 'Firebase Hosting', icon: 'fa-cloud' },
    { id: 'client', name: 'Angular', icon: 'fa-window-maximize' },
    { id: 'data', name: 'Cloud Firestore', icon: 'fa-database' },
    { id: 'ai', name: 'Ollama · Gemma', icon: 'fa-brain' },
    { id: 'api', name: 'Node.js', icon: 'fa-server' },
    { id: 'translation', name: 'Google Cloud', icon: 'fa-language' }
  ];
  readonly edges = [
    { id: 'delivery', to: 'hosting', direction: 'right' },
    { id: 'read', to: 'data', direction: 'right' },
    { id: 'tunnel', to: 'api', direction: 'down' },
    { id: 'model', to: 'ai', direction: 'left' },
    { id: 'remote', to: 'translation', direction: 'right' }
  ];
  readonly routes = [
    { id: 'load', path: ['hosting', 'client'] },
    { id: 'browse', path: ['client', 'data'] },
    { id: 'ask', path: ['client', 'api', 'ai'] },
    { id: 'translate', path: ['client', 'api', 'translation'] }
  ];
  current = this.routes[0];
  active = 'client';

  select(route: typeof this.routes[number]) {
    this.current = route;
    this.active = route.path[route.path.length - 1];
  }

  inspect(id: string) {
    if (!this.current.path.includes(id)) {
      this.current = this.routes.find(route => route.path.includes(id))!;
    }
    this.active = id;
  }
}
