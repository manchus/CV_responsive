import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;
  let http: HttpTestingController;
  const auth = { getIdToken: jasmine.createSpy('getIdToken') };
  const url = environment.backendUrl + '/upload';
  const file = new File(['test'], 'test.png', { type: 'image/png' });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: AuthService, useValue: auth }],
    });
    service = TestBed.inject(StorageService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('does not upload while signed out', async () => {
    auth.getIdToken.and.resolveTo(null);
    await expectAsync(firstValueFrom(service.uploadImage(file))).toBeRejected();
    http.expectNone(url);
  });

  it('sends the Firebase token with the multipart file', async () => {
    auth.getIdToken.and.resolveTo('test-token');
    const result = firstValueFrom(service.uploadImage(file));
    await Promise.resolve();
    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');
    expect(request.request.body.get('file').name).toBe(file.name);
    request.flush('image-url');
    expect(await result).toBe('image-url');
  });
});
