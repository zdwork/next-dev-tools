import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import JsonToToml from '../components/JsonToToml';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function JsonToTomlPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('jsonToToml.pageTitle')}</title>
        <meta name="description" content={t('jsonToToml.description')} />
      </Head>
      <JsonToToml />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
