import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Base64FileConverter from '../components/Base64FileConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function Base64FileConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('base64FileConverter.pageTitle')}</title>
        <meta name="description" content={t('base64FileConverter.description')} />
      </Head>
      <Base64FileConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
