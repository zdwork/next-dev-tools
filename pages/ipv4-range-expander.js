import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import Ipv4RangeExpander from '../components/Ipv4RangeExpander';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function Ipv4RangeExpanderPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('ipv4RangeExpander.pageTitle')}</title>
        <meta name="description" content={t('ipv4RangeExpander.description')} />
      </Head>
      <Ipv4RangeExpander />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
