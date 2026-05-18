import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import NumeronymGenerator from '../components/NumeronymGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function NumeronymGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('numeronymGenerator.pageTitle')}</title>
        <meta name="description" content={t('numeronymGenerator.description')} />
      </Head>
      <NumeronymGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
