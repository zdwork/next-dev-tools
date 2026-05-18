import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Base64EncodeOrDecode from '../components/Base64EncodeOrDecode';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function Base64Page() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('base64.pageTitle')}</title>
      </Head>
      <Base64EncodeOrDecode />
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