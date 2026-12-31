import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { catchError, distinctUntilChanged, forkJoin, from, map, of, Subscription, switchMap } from 'rxjs';
import { SeoService } from '../../../services/seo.service';
import { BlogService } from '../../../services/blog.service';
import { TranslationService } from '../../../services/translation.service';
import { Post } from '../../../models/post.model';
import { categoryKey, categoryLabel, fold } from '../categories';

export function minutes(post: Post): number {
  const parts = (post.content ?? []).map(block => typeof block.data === 'string'
    ? block.data : block.data?.caption ?? block.data?.content);
  const summary = post.isHtml ? post.summary.replace(/<[^>]*>/g, ' ') : post.summary;
  const words = [summary, ...parts].join(' ').match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu);
  return Math.max(1, Math.ceil((words?.length ?? 0) / 200));
}

function topics(post: Post) {
  return new Set((post.categories ?? []).map(categoryKey));
}

export function recommendations(post: Post, posts: Post[]) {
  const tags = topics(post);
  const words = (title: string) => new Set(fold(title).match(/[a-z0-9]{4,}/g) ?? []);
  const title = words(post.title);
  return posts.filter(p => p.id && p.id !== post.id).map(p => {
    const shared = [...topics(p)].filter(tag => tags.has(tag)).length;
    const terms = [...words(p.title)].filter(word => title.has(word)).length;
    const raw = p.createdAt as Date & { toMillis?: () => number };
    const time = raw?.toMillis?.() ?? new Date(raw).getTime();
    return { p, score: shared + terms * 2, time: time || 0 };
  }).filter(row => row.score > 0)
    .sort((a, b) => b.score - a.score || b.time - a.time)
    .slice(0, 3).map(row => row.p);
}

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [TranslocoModule, RouterLink],
  templateUrl: './post-detail.component.html',
  styleUrls: ['./post-detail.component.css']
})
export class PostDetailComponent {
  private seo = inject(SeoService);
  private blog = inject(BlogService);
  private translator = inject(TranslationService);
  private translation?: Subscription;
  private archive?: Promise<Post[]>;
  private voted = new Set<string>();
  readonly categoryLabel = categoryLabel;
  post?: Post;
  related: Post[] = [];
  loading = true;
  lang = 'en';
  date = '';
  duration = 1;
  url = '';
  linkedin = '';
  facebook = '';
  email = '';
  copied = false;
  manual = false;
  canVote = true;
  voteFailed = false;
  translating = false;
  failed = false;
  translated?: { title: string; summary: string };

  constructor() {
    inject(TranslocoService).langChanges$.pipe(takeUntilDestroyed()).subscribe(lang => {
      this.lang = lang;
      if (this.post) this.share(this.post);
      this.clearTranslation();
      this.formatDate();
    });
    inject(ActivatedRoute).paramMap.pipe(
      map(params => params.get('id')!),
      distinctUntilChanged(),
      switchMap(id => {
        this.loading = true;
        this.post = undefined;
        this.related = [];
        this.clearTranslation();
        this.manual = this.copied = this.voteFailed = false;
        return from(this.blog.getPostById(id)).pipe(catchError(() => of(null)));
      }),
      takeUntilDestroyed()
    ).subscribe(post => {
      this.loading = false;
      if (!post?.id) return;
      this.post = post;
      this.canVote = !this.voted.has(post.id);
      this.duration = minutes(post);
      this.formatDate();
      this.share(post);
      window.scrollTo(0, 0);
      this.archive ??= this.blog.getPosts().catch(() => []);
      this.archive.then(posts => {
        if (this.post === post) this.related = recommendations(post, posts);
      });
    });
  }

  private share(post: Post) {
    const data = this.seo.update('post/' + encodeURIComponent(post.id!), this.lang, post.title, post.summary, post.imageUrl);
    this.url = data.url;
    const link = encodeURIComponent(this.url);
    this.linkedin = 'https://www.linkedin.com/sharing/share-offsite/?url=' + link;
    this.facebook = 'https://www.facebook.com/sharer/sharer.php?u=' + link;
    this.email = 'mailto:?subject=' + encodeURIComponent(data.name) + '&body=' + link;
  }

  private formatDate() {
    const date = this.post?.createdAt;
    this.date = date && Number.isFinite(date.getTime())
      ? date.toLocaleDateString(this.lang, { dateStyle: 'long' }) : '';
  }

  private clearTranslation() {
    this.translation?.unsubscribe();
    this.translated = undefined;
    this.translating = this.failed = false;
  }

  ngOnDestroy() { this.clearTranslation(); }

  toggle(open: boolean, post: Post) {
    if (!open) { this.clearTranslation(); return; }
    if (this.translating || this.translated || this.failed) return;
    this.failed = false;
    this.translating = true;
    this.translation = forkJoin({
      title: this.translator.translateText(post.title, this.lang),
      summary: this.translator.translateText(post.summary, this.lang)
    }).subscribe({
      next: result => { this.translated = result; this.translating = false; },
      error: () => { this.failed = true; this.translating = false; }
    });
  }

  async copy() {
    const url = this.url;
    try {
      await navigator.clipboard.writeText(url);
      if (this.url === url) { this.copied = true; this.manual = false; }
    } catch {
      if (this.url === url) this.manual = true;
    }
  }

  async vote(post: Post, up: boolean) {
    if (!this.canVote || !post.id || this.voted.has(post.id)) return;
    this.voted.add(post.id);
    this.canVote = this.voteFailed = false;
    try {
      if (up) await this.blog.likePost(post.id);
      else await this.blog.dislikePost(post.id);
      const field = up ? 'likes' : 'dislikes';
      post[field] = (post[field] || 0) + 1;
    } catch {
      this.voted.delete(post.id);
      if (this.post === post) this.canVote = this.voteFailed = true;
    }
  }
}
