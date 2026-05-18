import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import MimeTypes from '../components/MimeTypes';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function MimeTypesPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('mimeTypes.pageTitle')}</title>
        <meta name="description" content={t('mimeTypes.description')} />
      </Head>
      <MimeTypes />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
