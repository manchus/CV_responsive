import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  Auth,
  User,
  idToken,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from '@angular/fire/auth';
import { Firestore, doc, getDocFromServer } from '@angular/fire/firestore';
import { catchError, from, of, shareReplay, switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private auth = inject(Auth);
  private router = inject(Router);

  private db = inject(Firestore);

  readonly isAdmin$ = idToken(this.auth).pipe(
    switchMap(token => token && this.auth.currentUser
      ? from(this.checkAccess(this.auth.currentUser)).pipe(catchError(() => of(false)))
      : of(false)),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  private async checkAccess(user: User): Promise<boolean> {
    const token = await user.getIdTokenResult();
    if (token.signInProvider !== 'google.com' || token.claims['email_verified'] !== true ||
        token.claims['email'] !== 'german.herrera75@gmail.com') return false;
    await getDocFromServer(doc(this.db, 'adminAccess/check'));
    return this.auth.currentUser?.uid === user.uid;
  }

  async login(): Promise<boolean> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const { user } = await signInWithPopup(this.auth, provider);
    let allowed = false;
    try {
      allowed = await this.checkAccess(user);
      return allowed;
    } finally {
      if (!allowed && this.auth.currentUser?.uid === user.uid) await signOut(this.auth);
    }
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
    await this.router.navigate(['/']);
  }

  async getIdToken(): Promise<string | null> {
    return this.auth.currentUser ? this.auth.currentUser.getIdToken() : null;
  }
}
