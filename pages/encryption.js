import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Encryption from '../components/Encryption';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function EncryptionPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('encryption.pageTitle')}</title>
        <meta name="description" content={t('encryption.description')} />
      </Head>
      <Encryption />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
