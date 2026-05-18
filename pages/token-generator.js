import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import TokenGenerator from '../components/TokenGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function TokenGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('tokenGenerator.pageTitle')}</title>
        <meta name="description" content={t('tokenGenerator.description')} />
      </Head>
      <TokenGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
