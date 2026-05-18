import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import SqlPrettify from '../components/SqlPrettify';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function SqlPrettifyPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('sqlPrettify.pageTitle')}</title>
        <meta name="description" content={t('sqlPrettify.description')} />
      </Head>
      <SqlPrettify />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
