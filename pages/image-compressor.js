import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';
import ImageCompressor from '../components/ImageCompressor';

export default function ImageCompressorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('imageCompressor.pageTitle')}</title>
      </Head>
      <ImageCompressor />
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
