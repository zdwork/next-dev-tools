import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import MacAddressLookup from '../components/MacAddressLookup';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function MacAddressLookupPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('macAddressLookup.pageTitle')}</title>
        <meta name="description" content={t('macAddressLookup.description')} />
      </Head>
      <MacAddressLookup />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
