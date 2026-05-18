import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import RsaKeyPairGenerator from '../components/RsaKeyPairGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function RsaKeyPairGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('rsaKeyPairGenerator.pageTitle')}</title>
        <meta name="description" content={t('rsaKeyPairGenerator.description')} />
      </Head>
      <RsaKeyPairGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
