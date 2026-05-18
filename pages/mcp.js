import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';
import McpPage from '../components/McpPage';

export default function Mcp(props) {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('mcp.pageTitle')}</title>
        <meta name="description" content={t('mcp.pageDescription')} />
      </Head>
      <McpPage {...props} />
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
