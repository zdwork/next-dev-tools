import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Home from '../components/Home/Home';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function IndexPage(props) {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('home.pageTitle')}</title>
      </Head>
      <Home {...props} />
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