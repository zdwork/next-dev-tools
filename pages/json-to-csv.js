import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import JsonToCsv from '../components/JsonToCsv';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function JsonToCsvPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('jsonToCsv.pageTitle')}</title>
        <meta name="description" content={t('jsonToCsv.description')} />
      </Head>
      <JsonToCsv />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
