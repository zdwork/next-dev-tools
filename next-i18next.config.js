const path = require('path');

module.exports = {
  i18n: {
    defaultLocale: 'en',
    locales: ['zh', 'en'],
    // false disables locale auto-detection; default true detects browser language
    // localeDetection: false,
  },
  defaultNS: 'translation',
  localePath: path.resolve('./public/locales'),
  reloadOnPrerender: process.env.NODE_ENV === 'development',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
}; 