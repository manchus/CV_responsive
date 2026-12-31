import { Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { languages, preview } from './previews';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private router = inject(Router);
  private i18n = inject(TranslocoService);

  constructor() {
    this.router.events.subscribe(event => {
      if (!(event instanceof NavigationEnd)) return;
      const parts = event.urlAfterRedirects.split(/[?#]/)[0].split('/').filter(Boolean);
      if (languages.includes(parts[0])) this.i18n.setActiveLang(parts.shift()!);
      const lang = this.i18n.getActiveLang();
      const path = parts.join('/');
      document.documentElement.lang = lang;
      if (['resume', 'projects', 'posts', 'infrastructure'].includes(path)) {
        this.update(path, lang);
      } else if (document.querySelector('link[rel="canonical"]')?.getAttribute('href')
          !== preview(path, lang).url) {
        this.clear();
        document.title = 'German Herrera';
        if (['login', 'create', 'admin'].includes(path)) {
          this.meta('robots', 'noindex');
        }
      }
    });
  }

  switchLanguage(lang: string) {
    const url = this.router.url.replace(/^\/(en|fr|es)\//, '/');
    if (/^\/(resume|projects|posts|post|infrastructure)(?:[/?#]|$)/.test(url)) {
      void this.router.navigateByUrl('/' + lang + url);
    } else {
      document.documentElement.lang = lang;
      this.i18n.setActiveLang(lang);
    }
  }

  private clear() {
    document.head.querySelectorAll('[data-seo]').forEach(node => node.remove());
  }

  private meta(key: string, value: string) {
    const tag = document.createElement('meta');
    tag.setAttribute('data-seo', '');
    tag.setAttribute(key.startsWith('og:') ? 'property' : 'name', key);
    tag.content = value;
    document.head.append(tag);
  }

  update(path: string, lang: string, title?: string, summary?: string, image?: string) {
    const data = preview(path, lang, title, summary, image);
    this.clear();
    document.title = data.heading;
    Object.entries(data.tags).forEach(([key, value]) => this.meta(key, value));
    data.links.forEach((href, i) => {
      const link = document.createElement('link');
      link.setAttribute('data-seo', '');
      link.rel = i ? 'alternate' : 'canonical';
      if (i) link.hreflang = languages[i - 1] ?? 'x-default';
      link.href = href;
      document.head.append(link);
    });
    return data;
  }
}
