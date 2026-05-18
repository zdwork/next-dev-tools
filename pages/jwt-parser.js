import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import JwtParser from '../components/JwtParser';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function JwtParserPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('jwtParser.pageTitle')}</title>
        <meta name="description" content={t('jwtParser.description')} />
      </Head>
      <JwtParser />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
