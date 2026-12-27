import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MyAIService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.backendUrl;

  wakeupLocalAI(status: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/ai/wakeup`, { status });
  }

  requestAI(text: string, lang: string, model: string): Observable<string> {
    const body = { text, lang, model };

    return this.http
      .post<{ answer: string }>(`${this.apiUrl}/api/ai/chat`, body)
      .pipe(map((response) => response.answer));
  }
}
