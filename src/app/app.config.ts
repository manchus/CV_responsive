import {
  APP_INITIALIZER,
  ApplicationConfig,
  isDevMode,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TranslocoService, provideTransloco } from '@jsverse/transloco';

import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { apiInterceptor } from './interceptors/api.interceptor';
import { TranslocoHttpLoader } from './transloco-loader';
import { AvailableLanguages, AvailablesLanguages } from './transloco-config';

export function initializeTransloco(translocoService: TranslocoService) {
  return () => {
    const browserLang = location.pathname.match(/^\/(en|es|fr)\//)?.[1] ?? navigator.language.split('-')[0];
    const availableLangs = translocoService.getAvailableLangs() as string[];
    if (availableLangs.includes(browserLang)) {
      translocoService.setActiveLang(browserLang);
    } else {
      translocoService.setActiveLang(AvailableLanguages.FR);
    }
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([apiInterceptor])),
    provideTransloco({
      config: {
        availableLangs: AvailablesLanguages,
        defaultLang: AvailableLanguages.FR,
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
        fallbackLang: AvailableLanguages.FR,
        missingHandler: {
          useFallbackTranslation: true,
        },
      },
      loader: TranslocoHttpLoader,
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeTransloco,
      deps: [TranslocoService],
      multi: true,
    },
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
  ],
};
