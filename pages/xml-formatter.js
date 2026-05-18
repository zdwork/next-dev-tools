import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import XmlFormatter from '../components/XmlFormatter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function XmlFormatterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('xmlFormatter.pageTitle')}</title>
        <meta name="description" content={t('xmlFormatter.description')} />
      </Head>
      <XmlFormatter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
