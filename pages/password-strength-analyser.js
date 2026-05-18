import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import PasswordStrengthAnalyser from '../components/PasswordStrengthAnalyser';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function PasswordStrengthAnalyserPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('passwordStrengthAnalyser.pageTitle')}</title>
        <meta name="description" content={t('passwordStrengthAnalyser.description')} />
      </Head>
      <PasswordStrengthAnalyser />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
