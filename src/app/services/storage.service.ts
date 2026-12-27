import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { defer, Observable, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private readonly apiUrl = environment.backendUrl;

  uploadImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);

    return defer(() => this.auth.getIdToken()).pipe(
      switchMap(token => {
        if (!token) throw new Error('Sign in before uploading.');
        return this.http.post(`${this.apiUrl}/upload`, formData, {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'text',
        });
      })
    );
  }

  sendData(data: any) {
    return this.http.post(`${this.apiUrl}/api/your-endpoint`, data);
  }
}
