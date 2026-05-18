import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import WifiQrCodeGenerator from '../components/WifiQrCodeGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function WifiQrCodeGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('wifiQrCodeGenerator.pageTitle')}</title>
        <meta name="description" content={t('wifiQrCodeGenerator.description')} />
      </Head>
      <WifiQrCodeGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
