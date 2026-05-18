import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import RandomPortGenerator from '../components/RandomPortGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function RandomPortGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('randomPortGenerator.pageTitle')}</title>
        <meta name="description" content={t('randomPortGenerator.description')} />
      </Head>
      <RandomPortGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
