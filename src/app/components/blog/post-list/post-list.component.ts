import { Component, ElementRef, OnInit, computed, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { BlogService } from '../../../services/blog.service';
import { Post } from '../../../models/post.model';
import { TranslocoModule } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { categoryKey, categoryLabel, categoryTerms, fold } from '../categories';

function indexPost(post: Post) {
  const raw = post.createdAt as Date | { toDate(): Date } | string | number | null;
  const date = raw == null ? null : typeof raw === 'object' && 'toDate' in raw
    ? raw.toDate() : new Date(raw);
  const categories = (post.categories || []).map(c => c.trim()).filter(Boolean);
  const body = Array.isArray(post.content) ? post.content.map(({ data }) =>
    typeof data === 'string' ? data : data?.caption ?? data?.content) : [post.content];
  const text = [post.title, post.summary, post.author, ...categories.map(categoryTerms), ...body].join(' ');
  return { ...post, categories, date: date && Number.isFinite(date.getTime()) ? date : null,
    keys: categories.map(categoryKey), text: fold(text.replace(/<[^>]+>/g, ' ')) };
}

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [TranslocoModule, CommonModule, RouterLink],
  templateUrl: './post-list.component.html',
  styleUrls: ['./post-list.component.css'],
})
export class PostListComponent implements OnInit {
  readonly categoryLabel = categoryLabel;
  private blog = inject(BlogService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private host: ElementRef<HTMLElement> = inject(ElementRef);
  private posts = signal<ReturnType<typeof indexPost>[]>([]);
  loading = true;
  failed = false;
  query = signal('');
  category = signal('');
  oldest = signal(false);
  size = signal(window.innerWidth < 576 ? 3 : 6);
  requested = signal(1);

  categories = computed(() => {
    const names = new Map<string, string>();
    for (const post of this.posts()) {
      post.categories.forEach((name, i) => names.set(post.keys[i], name));
    }
    if (this.category() && !names.has(this.category())) names.set(this.category(), this.category());
    return [...names].sort((a, b) => a[1].localeCompare(b[1]));
  });

  results = computed(() => {
    const terms = fold(this.query()).split(/\s+/).filter(Boolean);
    const category = this.category();
    const direction = this.oldest() ? 1 : -1;
    return this.posts().filter(post => (!category || post.keys.includes(category)) &&
      terms.every(term => post.text.includes(term))).sort((a, b) => {
      if (!a.date || !b.date) return Number(!!b.date) - Number(!!a.date);
      return direction * (a.date.getTime() - b.date.getTime()) ||
        (a.id ?? '').localeCompare(b.id ?? '');
    });
  });
  total = computed(() => Math.max(1, Math.ceil(this.results().length / this.size())));
  page = computed(() => Math.min(this.requested(), this.total()));
  start = computed(() => (this.page() - 1) * this.size());
  visible = computed(() => this.results().slice(this.start(), this.start() + this.size()));

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      this.query.set(params.get('q') ?? '');
      this.category.set(categoryKey(params.get('category') ?? ''));
      this.oldest.set(params.get('sort') === 'oldest');
      const page = Number(params.get('page'));
      this.requested.set(Number.isSafeInteger(page) && page > 0 ? page : 1);
    });
  }

  ngOnInit() { return this.loadPosts(); }

  async loadPosts() {
    this.loading = true;
    this.failed = false;
    try {
      this.posts.set((await this.blog.getPosts()).map(indexPost));
    } catch {
      this.failed = true;
    } finally {
      this.loading = false;
    }
  }

  @HostListener('window:resize')
  resize() {
    const size = window.innerWidth < 576 ? 3 : 6;
    if (size === this.size()) return;
    const first = this.start();
    this.size.set(size);
    this.update(Math.floor(first / size) + 1);
  }

  update(page = 1) {
    this.requested.set(page);
    void this.router.navigate([], {
      relativeTo: this.route, replaceUrl: true, queryParamsHandling: 'merge',
      queryParams: { q: this.query() || null, category: this.category() || null,
        sort: this.oldest() ? 'oldest' : null, page: page > 1 ? page : null }
    });
  }

  turn(page: number) {
    this.update(page);
    const heading = this.host.nativeElement.querySelector<HTMLElement>('.results');
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  }

  reset() {
    this.query.set('');
    this.category.set('');
    this.oldest.set(false);
    this.update();
  }
}
