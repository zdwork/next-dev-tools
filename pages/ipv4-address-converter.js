import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Ipv4AddressConverter from '../components/Ipv4AddressConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function Ipv4AddressConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('ipv4AddressConverter.pageTitle')}</title>
        <meta name="description" content={t('ipv4AddressConverter.description')} />
      </Head>
      <Ipv4AddressConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
