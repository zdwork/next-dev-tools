import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Ipv4SubnetCalculator from '../components/Ipv4SubnetCalculator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function Ipv4SubnetCalculatorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('ipv4SubnetCalculator.pageTitle')}</title>
        <meta name="description" content={t('ipv4SubnetCalculator.description')} />
      </Head>
      <Ipv4SubnetCalculator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
