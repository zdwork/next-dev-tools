import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Chronometer from '../components/Chronometer';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function ChronometerPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('chronometer.pageTitle')}</title>
        <meta name="description" content={t('chronometer.description')} />
      </Head>
      <Chronometer />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
