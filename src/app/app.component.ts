import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SeoService } from './services/seo.service';
import { RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SharedService } from './services/shared.service';

import { LeftBarComponent } from './components/left-bar/left-bar.component';
import { TopComponent } from './components/top/top.component';
import { AiAgentComponent } from './components/ai-agent/ai-agent.component';

import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AvailableLanguages } from './transloco-config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    LeftBarComponent,
    TopComponent,
    AiAgentComponent,
    TranslocoModule,
    FormsModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  private seo = inject(SeoService);
  private destroyRef = inject(DestroyRef);
  private translocoService = inject(TranslocoService);
  private service = inject(SharedService);

  currentLang: string = this.translocoService.getActiveLang();
  isDarkMode: boolean = false;

  skills: any[] = [];
  currentHit: string = '';
  currentProject: string = '';
  hits: string[] = [];
  detailProject: any = {
    n: '',
    nom: '',
    lang: '',
    tools: '',
    repos: '',
    deploy: '',
    description: '',
  };

  public languages: { code: AvailableLanguages; name: string }[] = [
    { code: AvailableLanguages.EN, name: 'languages.en' },
    { code: AvailableLanguages.FR, name: 'languages.fr' },
    { code: AvailableLanguages.ES, name: 'languages.es' },
  ];

  ngOnInit() {
    this.translocoService.langChanges$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((lang) => {
        this.currentLang = lang;
      });

    this.service.hitDetailNew
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        this.currentHit = event;
        this.hits = this.currentHit ? this.currentHit.split('-') : [];
      });

    this.service.projectDetailNew
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        this.currentProject = event;
        if (this.currentProject) {
          this.service
            .getProject('hv_' + this.translocoService.getActiveLang(), this.currentProject)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((res) => {
              this.detailProject = res || {};
            });
        }
      });

    this.initializeTheme();
    this.initializeTextSize();
  }

  refreshSkills() {
    this.service
      .getSkills('hv_' + this.translocoService.getActiveLang())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => (this.skills = res));
  }

  addSkill(newSkill: string) {
    this.service.addSkill(newSkill).then(() => {
      this.refreshSkills();
    });
  }

  deleteSkill(id: string) {
    this.service.deleteSkill(id).then(() => {
      this.refreshSkills();
    });
  }

  initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      this.isDarkMode = true;
      document.body.setAttribute('data-theme', 'dark');
    } else {
      this.isDarkMode = false;
      document.body.removeAttribute('data-theme');
    }
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    if (this.isDarkMode) {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  }

  initializeTextSize() {
    const savedSize = localStorage.getItem('font-size');
    if (savedSize) {
      this.setTextSize(savedSize);
    } else {
      this.setTextSize('md');
    }
  }

  setTextSize(size: string) {
    let fontSize = '16px';
    if (size === 'sm') {
      fontSize = '14px';
    } else if (size === 'lg') {
      fontSize = '18px';
    }
    document.documentElement.style.fontSize = fontSize;
    localStorage.setItem('font-size', size);
  }

  mnuLang(lang: string) {
    this.seo.switchLanguage(lang);
  }
}
