import 'i18next';
import type { resources } from './index';

// Type-safe translation keys: t('typo.key') fails to compile.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: (typeof resources)['en'];
  }
}
