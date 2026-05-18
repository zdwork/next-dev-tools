import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import RegexMemo from '../components/RegexMemo';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function RegexMemoPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('regexMemo.pageTitle')}</title>
        <meta name="description" content={t('regexMemo.description')} />
      </Head>
      <RegexMemo />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
