import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import JsonFormatter from '../components/JsonFormatter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function JsonPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('json.pageTitle')}</title>
      </Head>
      <JsonFormatter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return {
    props: {
      ...(await serverSideTranslations(lang, ['translation'])),
    },
  };
} 