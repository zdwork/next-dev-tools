import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import PercentageCalculator from '../components/PercentageCalculator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function PercentageCalculatorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('percentageCalculator.pageTitle')}</title>
        <meta name="description" content={t('percentageCalculator.description')} />
      </Head>
      <PercentageCalculator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
