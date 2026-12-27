import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [NgIf],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  errorMessage = '';
  isSubmitting = false;

  async onSubmit(): Promise<void> {
    if (this.isSubmitting) return;
    this.errorMessage = '';
    this.isSubmitting = true;
    try {
      if (!await this.authService.login()) {
        this.errorMessage = 'This account does not have administrator access.';
        return;
      }
      const target = this.route.snapshot.queryParamMap.get('returnUrl');
      await this.router.navigateByUrl(target === '/create' || target === '/admin' ? target : '/posts');
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code;
      this.errorMessage = code === 'auth/popup-blocked'
        ? 'Allow pop-ups for this website and try again.'
        : code === 'auth/popup-closed-by-user'
          ? 'Sign-in cancelled.'
          : 'Could not verify administrator access. Please try again.';
    } finally {
      this.isSubmitting = false;
    }
  }
}
