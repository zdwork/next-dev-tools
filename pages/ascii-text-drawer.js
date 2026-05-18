import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import AsciiTextDrawer from '../components/AsciiTextDrawer';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function AsciiTextDrawerPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('asciiTextDrawer.pageTitle')}</title>
        <meta name="description" content={t('asciiTextDrawer.description')} />
      </Head>
      <AsciiTextDrawer />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
