import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import XmlToJson from '../components/XmlToJson';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function XmlToJsonPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('xmlToJson.pageTitle')}</title>
        <meta name="description" content={t('xmlToJson.description')} />
      </Head>
      <XmlToJson />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
