import { categoryLabel } from '../categories';
import { Component, OnInit, ViewEncapsulation, DestroyRef, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BlogService } from '../../../services/blog.service';
import { Post } from '../../../models/post.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslationService } from '../../../services/translation.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [TranslocoModule, CommonModule, FormsModule],
  templateUrl: './post-detail.component.html',
  styleUrls: ['./post-detail.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class PostDetailComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private blogService = inject(BlogService);
  private sanitizer = inject(DomSanitizer);
  private translocoService = inject(TranslocoService);
  private translationService = inject(TranslationService);

  post: Post | null = null;
  summaryText = '';
  summary: SafeHtml = '';
  summaryTranslated: SafeHtml = '';
  lang = '';
  likes = 0;
  dislikes = 0;
  canVote = true;
  currentLang: string = this.translocoService.getActiveLang();

  translatedSummary: string = '';
  translatedTitle: string = '';
  translatedLang: string = '';
  isTranslating: boolean = false;

  private id = '';

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = id;
      this.post = await this.blogService.getPostById(id);
      this.likes = this.post?.likes ? this.post.likes : 0;
      this.summaryText = this.post?.summary ?? '';
      this.summary = this.post?.isHtml
        ? this.sanitizer.bypassSecurityTrustHtml(this.summaryText)
        : this.summaryText;
      this.dislikes = this.post?.dislikes ? this.post.dislikes : 0;
      this.lang = this.post?.lang ?? '';
    }

    this.translocoService.langChanges$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(async (lang) => {
        this.currentLang = lang;
        if (this.post && this.lang !== this.currentLang) {
          await this.translateTo();
        }
      });
  }

  async likePost() {
    if (this.canVote) {
      await this.blogService.likePost(this.id);
      this.likes++;
      this.canVote = false;
    }
  }

  async dislikePost() {
    if (this.canVote) {
      await this.blogService.dislikePost(this.id);
      this.dislikes++;
      this.canVote = false;
    }
  }

  readonly categoryLabel = categoryLabel;

  searchByCategory(cat: string) {
    this.router.navigate(['/posts'], { queryParams: { category: cat } });
  }

  async translateTo() {
    if (!this.summaryText) return;
    this.isTranslating = true;

    try {
      const result = await firstValueFrom(
        this.translationService.translateText(this.summaryText, this.currentLang)
      );
      this.translatedTitle =
        (await firstValueFrom(
          this.translationService.translateText(this.post?.title ?? '', this.currentLang)
        )) || '';

      if (result) {
        this.translatedSummary = result;
        this.summaryTranslated = this.post?.isHtml
          ? this.sanitizer.bypassSecurityTrustHtml(this.translatedSummary)
          : this.translatedSummary;
        this.translatedLang = this.currentLang;
      }
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      this.isTranslating = false;
    }
  }
}

