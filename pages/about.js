import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import About from '../components/About';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function AboutPage(props) {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('about.pageTitle')}</title>
      </Head>
      <About {...props} />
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