// Resolve preferred language from request and cookie
export function getLangFromReq(req, locale, defaultLocale = 'en') {
  let lang = locale;
  if (req && req.headers && req.headers.cookie) {
    const match = req.headers.cookie.match(/NEXT_LOCALE=([^;]+)/);
    if (match) {
      lang = match[1];
    }
  }
  if (!lang) lang = defaultLocale || 'en';
  return lang;
} 