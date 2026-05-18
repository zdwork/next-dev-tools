import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import BenchmarkBuilder from '../components/BenchmarkBuilder';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function BenchmarkBuilderPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('benchmarkBuilder.pageTitle')}</title>
        <meta name="description" content={t('benchmarkBuilder.description')} />
      </Head>
      <BenchmarkBuilder />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
