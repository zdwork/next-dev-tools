import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import TextDiffChecker from '../components/TextDiffChecker';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function TextDiffPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('textDiff.pageTitle')}</title>
      </Head>
      <TextDiffChecker />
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