import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.backendUrl;

  uploadImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${this.apiUrl}/upload`, formData, {
      responseType: 'text',
    });
  }

  sendData(data: any) {
    return this.http.post(`${this.apiUrl}/api/your-endpoint`, data);
  }
}
