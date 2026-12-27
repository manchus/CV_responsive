import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { BlogService } from '../../../services/blog.service';
import { Post } from '../../../models/post.model';
import { Timestamp } from '@angular/fire/firestore';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [TranslocoModule, CommonModule, RouterLink, FormsModule],
  templateUrl: './post-list.component.html',
  styleUrls: ['./post-list.component.css'],
})
export class PostListComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private blogService = inject(BlogService);
  private translocoService = inject(TranslocoService);
  private route = inject(ActivatedRoute);

  posts: Post[] = [];
  filteredPosts: Post[] = [];
  searchTerm: string = '';
  currentLang: string = this.translocoService.getActiveLang();

  ngOnInit(): void {
    this.translocoService.langChanges$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((lang) => {
        this.currentLang = lang;
      });

    this.loadPosts();
  }

  async loadPosts() {
    this.posts = await this.blogService.getPosts();
    this.posts = this.posts.map((item) => {
      if (item.createdAt && (item.createdAt as any).toDate) {
        item.createdAt = (item.createdAt as unknown as Timestamp).toDate();
      } else if (!(item.createdAt instanceof Date)) {
        item.createdAt = new Date(item.createdAt || Date.now());
      }
      return item;
    });

    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.searchTerm = params['category'] || '';
        this.filterPosts();
      });
  }

  filterPosts() {
    if (!this.searchTerm) {
      this.filteredPosts = this.posts;
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredPosts = this.posts.filter(
        (post) =>
          post.title?.toLowerCase().includes(term) ||
          post.summary?.toLowerCase().includes(term) ||
          post.categories?.some((category) =>
            category.toLowerCase().includes(term)
          )
      );
    }
  }

  searchCat(cat: string) {
    this.searchTerm = cat;
    this.filterPosts();
  }
}
