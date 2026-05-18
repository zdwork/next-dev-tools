import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Ipv6UlaGenerator from '../components/Ipv6UlaGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function Ipv6UlaGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('ipv6UlaGenerator.pageTitle')}</title>
        <meta name="description" content={t('ipv6UlaGenerator.description')} />
      </Head>
      <Ipv6UlaGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
