import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import ChmodCalculator from '../components/ChmodCalculator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function ChmodCalculatorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('chmodCalculator.pageTitle')}</title>
        <meta name="description" content={t('chmodCalculator.description')} />
      </Head>
      <ChmodCalculator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
