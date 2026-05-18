import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import JsonMinify from '../components/JsonMinify';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function JsonMinifyPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('jsonMinify.pageTitle')}</title>
        <meta name="description" content={t('jsonMinify.description')} />
      </Head>
      <JsonMinify />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
