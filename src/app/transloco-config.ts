import { TranslocoGlobalConfig } from '@jsverse/transloco-utils';

export enum AvailableLanguages {
  EN = 'en',
  FR = 'fr',
  ES = 'es',
}

export const availableLanguages = [
  AvailableLanguages.EN,
  AvailableLanguages.FR,
  AvailableLanguages.ES,
];

// Backward compatibility alias
export const AvailablesLanguages = availableLanguages;

const config: TranslocoGlobalConfig = {
  langs: availableLanguages,
  defaultLang: AvailableLanguages.EN,
  rootTranslationsPath: 'src/assets/i18n/',
};

export default config;

