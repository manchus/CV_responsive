import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MyAIService } from '../../services/my-ai.service';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-ai-agent',
  standalone: true,
  imports: [TranslocoModule, CommonModule, FormsModule],
  templateUrl: './ai-agent.component.html',
  styleUrl: './ai-agent.component.css',
})
export class AiAgentComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private myAIService = inject(MyAIService);
  private transloco = inject(TranslocoService);

  isOpen = false;
  isLoading = false;
  messages: any[] = [];
  query = '';

  ngOnInit() {
    this.transloco
      .selectTranslate('firstIA')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((translation) => {
        if (this.messages.length === 0) {
          this.messages = [{ text: translation, type: 'ai' }];
        }
      });

    this.myAIService
      .wakeupLocalAI('online')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (status) => console.log('AI Status:', status),
        error: (err) => console.error('AI Wakeup Error:', err),
      });
  }

  ask() {
    if (!this.query.trim()) return;
    const userMsg = this.query;
    this.messages.push({ text: userMsg, type: 'user' });
    this.query = '';
    this.isLoading = true;

    const currentLang = this.transloco.getActiveLang();
    this.myAIService
      .requestAI(userMsg, currentLang, 'tinyllama')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (answer) => {
          this.messages.push({ text: answer, type: 'ai' });
          this.isLoading = false;
        },
        error: (error) => {
          const errorMessage = error?.message || error || 'Unknown error';
          this.messages.push({
            text: `Error getting AI response: ${errorMessage}`,
            type: 'error',
          });
          this.isLoading = false;
        },
      });
  }
}
