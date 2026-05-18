import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Bcrypt from '../components/Bcrypt';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function BcryptPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('bcrypt.pageTitle')}</title>
        <meta name="description" content={t('bcrypt.description')} />
      </Head>
      <Bcrypt />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
