import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import CrontabGenerator from '../components/CrontabGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function CrontabGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('crontabGenerator.pageTitle')}</title>
        <meta name="description" content={t('crontabGenerator.description')} />
      </Head>
      <CrontabGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
