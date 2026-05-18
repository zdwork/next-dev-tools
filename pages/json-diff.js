import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import JsonDiff from '../components/JsonDiff';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function JsonDiffPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('jsonDiff.pageTitle')}</title>
        <meta name="description" content={t('jsonDiff.description')} />
      </Head>
      <JsonDiff />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
