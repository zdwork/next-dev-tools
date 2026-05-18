import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import EtaCalculator from '../components/EtaCalculator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function EtaCalculatorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('etaCalculator.pageTitle')}</title>
        <meta name="description" content={t('etaCalculator.description')} />
      </Head>
      <EtaCalculator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
