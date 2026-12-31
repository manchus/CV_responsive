import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';

const pages: Routes = [
  {
    path: 'infrastructure',
    loadComponent: () => import('./components/infrastructure/infrastructure.component').then(m => m.InfrastructureComponent),
  },
  {
    path: 'resume',
    loadComponent: () =>
      import('./components/resume/resume.component').then(
        (m) => m.ResumeComponent
      ),
  },
  {
    path: 'projects',
    loadComponent: () => import('./components/projects/projects.component').then(m => m.ProjectsComponent),
  },
  {
    path: 'posts',
    loadComponent: () =>
      import('./components/blog/post-list/post-list.component').then(
        (m) => m.PostListComponent
      ),
  },
  {
    path: 'post/:id',
    loadComponent: () =>
      import('./components/blog/post-detail/post-detail.component').then(
        (m) => m.PostDetailComponent
      ),
  },
  {
    path: 'projects/:slug',
    loadComponent: () => import('./components/projects/projects.component').then(m => m.ProjectsComponent),
  }
];

export const routes: Routes = [
  ...pages,
  ...['en', 'es', 'fr'].flatMap(lang => pages.map(page => ({ ...page, path: lang + '/' + page.path }))),
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./components/blog/create-post/create-post.component').then(
        (m) => m.CreatePostComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./components/blog/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },

  { path: '', redirectTo: 'resume', pathMatch: 'full' },
  { path: '**', redirectTo: 'resume' },
];
