import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import HashText from '../components/HashText';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function HashTextPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('hashText.pageTitle')}</title>
        <meta name="description" content={t('hashText.description')} />
      </Head>
      <HashText />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
