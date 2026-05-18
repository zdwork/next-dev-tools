import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import TemperatureConverter from '../components/TemperatureConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function TemperatureConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('temperatureConverter.pageTitle')}</title>
        <meta name="description" content={t('temperatureConverter.description')} />
      </Head>
      <TemperatureConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
