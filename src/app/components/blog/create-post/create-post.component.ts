import { categories, categoryLabel } from '../categories';
import { TranslocoModule } from '@jsverse/transloco';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf, NgFor, NgSwitch, NgSwitchCase } from '@angular/common';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom, Subscription } from 'rxjs';
import { BlogService } from '../../../services/blog.service';
import { StorageService } from '../../../services/storage.service';
import { Post, PostContentBlock } from '../../../models/post.model';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-create-post',
  standalone: true,
  imports: [TranslocoModule, FormsModule, NgIf, NgSwitch, NgFor, NgSwitchCase],
  templateUrl: './create-post.component.html',
  styleUrls: ['./create-post.component.css'],
})
export class CreatePostComponent {
  private destroyRef = inject(DestroyRef);
  private blogService = inject(BlogService);
  private storageService = inject(StorageService);
  private router = inject(Router);
  private authService = inject(AuthService);

  title: string = '';
  summary: string = '';
  isHtml: boolean = false;
  author: string = '';
  readonly options = categories;
  readonly categoryLabel = categoryLabel;
  categories: string[] = [];
  selectedFile: File | null = null;
  imageUrl: string | null = null;
  contentBlock: PostContentBlock[] = [];
  newBlockType: PostContentBlock['type'] = 'paragraph';

  isDragging = false;
  uploadMessage = '';
  publishing = false;
  publishError = '';

  get validationError(): string {
    if (!this.title.trim() || this.title.trim().length > 200) return 'Enter a title of 1–200 characters.';
    if (this.author.trim().length > 100) return 'Shorten the author name to 100 characters.';
    if (this.summary.length > 100000) return 'Shorten the summary to 100,000 characters.';
    if (this.categories.length > 20) return 'Select up to 20 categories.';
    if (this.contentBlock.length > 200) return 'Use up to 200 content blocks.';
    if (!this.imageUrl) return 'Add an image and wait for the upload to finish.';
    if (!/^https?:\/\/\S+$/.test(this.imageUrl) || this.imageUrl.length > 2048) return 'Invalid image link. Upload the image again.';
    return '';
  }
  private currentUpload?: Subscription;


  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    this.uploadImage();
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
    if (event.dataTransfer?.files) {
      this.selectedFile = event.dataTransfer.files[0];
      this.uploadImage();
    }
  }

  uploadImage() {
    if (!this.selectedFile) return;
    this.currentUpload?.unsubscribe();
    this.imageUrl = null;
    this.uploadMessage = 'Uploading…';
    this.currentUpload = this.storageService.uploadImage(this.selectedFile)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: url => {
          this.imageUrl = url;
          this.uploadMessage = 'Image uploaded.';
        },
        error: error => {
          this.uploadMessage = error.status === 401 || error.status === 403
            ? 'Sign in with the administrator Google account to upload images.'
            : 'Upload failed. Choose a JPEG, PNG, GIF or WebP up to 5 MB and try again.';
        },
      });
  }

  async onSubmit(): Promise<void> {
    if (this.publishing || this.validationError || !this.imageUrl) return;
    this.publishing = true;
    this.publishError = '';
    try {
      const post: Post = {
        title: this.title.trim(),
        content: this.contentBlock,
        summary: this.summary,
        author: this.author.trim() || 'Anonymous',
        imageUrl: this.imageUrl,
        categories: this.categories,
        isHtml: this.isHtml,
        lang: 'en',
        likes: 0,
        dislikes: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      if (!await firstValueFrom(this.authService.isAdmin$)) {
        this.publishError = 'Could not verify administrator access. Check your connection and Google sign-in, then retry.';
        return;
      }
      await this.blogService.createPost(post);
    } catch (error) {
      this.publishError = (error as {code?: string})?.code === 'permission-denied'
        ? 'Firestore denied this post. Check your administrator account and post fields. Your draft is still here.'
        : 'Could not publish. Check your connection and retry. Your draft is still here.';
      return;
    } finally {
      this.publishing = false;
    }
    await this.router.navigate(['/posts']);
  }

  async quit(): Promise<void> {
    await this.authService.logout();
  }

  addBlock() {
    const block: PostContentBlock = {
      id: crypto.randomUUID(),
      type: this.newBlockType,
      data: this.defaultDataForType(this.newBlockType),
    };
    this.contentBlock.push(block);
  }

  defaultDataForType(type: PostContentBlock['type']) {
    switch (type) {
      case 'title':
        return '';
      case 'paragraph':
        return '';
      case 'image':
        return { url: '', caption: '' };
      case 'quote':
        return '';
      case 'code':
        return { language: 'ts', content: '' };
    }
  }

  removeBlock(index: number) {
    this.contentBlock.splice(index, 1);
  }

  trackById(index: number, block: PostContentBlock): string | number {
    return block.id ?? index;
  }
}
