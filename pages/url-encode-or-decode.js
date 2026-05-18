import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import UrlEncodeOrDecode from '../components/UrlEncodeOrDecode';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function UrlEncoderPage() {
  const { t } = useTranslation();

  return (
    <>
      <Head>
        <title>{t('urlEncoder.pageTitle')}</title>
        <meta name="description" content={t('urlEncoder.description')} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <UrlEncodeOrDecode />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return {
    props: {
      ...(await serverSideTranslations(lang, ['translation'])),
    },
  };
} 