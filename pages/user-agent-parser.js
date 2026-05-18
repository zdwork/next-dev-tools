import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import UserAgentParser from '../components/UserAgentParser';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function UserAgentParserPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('userAgentParser.pageTitle')}</title>
        <meta name="description" content={t('userAgentParser.description')} />
      </Head>
      <UserAgentParser />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
