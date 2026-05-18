import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import UrlParser from '../components/UrlParser';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function UrlParserPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('urlParser.pageTitle')}</title>
        <meta name="description" content={t('urlParser.description')} />
      </Head>
      <UrlParser />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
