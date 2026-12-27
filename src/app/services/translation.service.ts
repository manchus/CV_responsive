import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { monitoredApi } from './monitored-api';

@Injectable({
  providedIn: 'root',
})
export class TranslationService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${monitoredApi}/api`;

  translateText(text: string, targetLang: string): Observable<string> {
    const body = { text, targetLang };

    return this.http
      .post<{ translation: string }>(`${this.apiUrl}/translate`, body)
      .pipe(map((response) => response.translation));
  }
}
