import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import StringObfuscator from '../components/StringObfuscator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function StringObfuscatorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('stringObfuscator.pageTitle')}</title>
        <meta name="description" content={t('stringObfuscator.description')} />
      </Head>
      <StringObfuscator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
