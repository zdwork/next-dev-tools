import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import WordCounter from '../components/WordCounter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function WordCounterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('wordCounter.pageTitle')}</title>
      </Head>
      <WordCounter />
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