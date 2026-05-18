import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import BasicAuthGenerator from '../components/BasicAuthGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function BasicAuthGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('basicAuthGenerator.pageTitle')}</title>
        <meta name="description" content={t('basicAuthGenerator.description')} />
      </Head>
      <BasicAuthGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
