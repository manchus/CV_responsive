import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';

import { authGuard } from './auth.guard';
import { AuthService } from './services/auth.service';

describe('authGuard', () => {
  function run(isAdmin: boolean) {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { isAdmin$: of(isAdmin) },
        },
      ],
    });
    return firstValueFrom(TestBed.runInInjectionContext(() => authGuard(
      {} as ActivatedRouteSnapshot, { url: '/create' } as RouterStateSnapshot
    )) as Observable<boolean | UrlTree>);
  }

  it('allows the verified owner', async () => {
    expect(await run(true)).toBe(true);
  });

  it('redirects non-administrators to login', async () => {
    const result = await run(false);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login?returnUrl=%2Fcreate');
  });
});
