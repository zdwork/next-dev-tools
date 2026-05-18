import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import HmacGenerator from '../components/HmacGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function HmacGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('hmacGenerator.pageTitle')}</title>
        <meta name="description" content={t('hmacGenerator.description')} />
      </Head>
      <HmacGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
