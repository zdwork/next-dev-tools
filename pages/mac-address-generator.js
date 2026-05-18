import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import MacAddressGenerator from '../components/MacAddressGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function MacAddressGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('macAddressGenerator.pageTitle')}</title>
        <meta name="description" content={t('macAddressGenerator.description')} />
      </Head>
      <MacAddressGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
