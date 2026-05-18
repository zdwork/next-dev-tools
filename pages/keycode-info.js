import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import KeycodeInfo from '../components/KeycodeInfo';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function KeycodeInfoPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('keycodeInfo.pageTitle')}</title>
        <meta name="description" content={t('keycodeInfo.description')} />
      </Head>
      <KeycodeInfo />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
