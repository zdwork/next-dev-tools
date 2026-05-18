import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import PdfSignatureChecker from '../components/PdfSignatureChecker';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function PdfSignatureCheckerPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('pdfSignatureChecker.pageTitle')}</title>
        <meta name="description" content={t('pdfSignatureChecker.description')} />
      </Head>
      <PdfSignatureChecker />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
