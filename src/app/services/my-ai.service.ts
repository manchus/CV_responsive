import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, timeout } from 'rxjs';
import { monitoredApi } from './monitored-api';

@Injectable({
  providedIn: 'root',
})
export class MyAIService {
  private http = inject(HttpClient);
  private readonly apiUrl = monitoredApi;

  requestAI(text: string, lang: string): Observable<string> {
    const body = { text, lang, model: 'gemma3:1b' };

    return this.http
      .post<{ answer: string }>(`${this.apiUrl}/api/ai/chat`, body)
      .pipe(
        timeout(90000),
        map(response => {
          if (typeof response?.answer !== 'string' || !response.answer.trim()) {
            throw new Error('Empty assistant response');
          }
          return response.answer.trim();
        })
      );
  }
}
