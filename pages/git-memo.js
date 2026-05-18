import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import GitMemo from '../components/GitMemo';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function GitMemoPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('gitMemo.pageTitle')}</title>
        <meta name="description" content={t('gitMemo.description')} />
      </Head>
      <GitMemo />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
