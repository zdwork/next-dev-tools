import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Bip39Generator from '../components/Bip39Generator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function Bip39GeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('bip39Generator.pageTitle')}</title>
        <meta name="description" content={t('bip39Generator.description')} />
      </Head>
      <Bip39Generator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
