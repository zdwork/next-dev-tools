import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import QrCodeGenerator from '../components/QrCodeGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function QrCodeGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('qrCodeGenerator.pageTitle')}</title>
        <meta name="description" content={t('qrCodeGenerator.description')} />
      </Head>
      <QrCodeGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
