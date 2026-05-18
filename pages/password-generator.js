import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import PasswordGenerator from '../components/PasswordGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function PasswordPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('password.pageTitle')}</title>
      </Head>
      <PasswordGenerator />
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