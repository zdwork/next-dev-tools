import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import UlidGenerator from '../components/UlidGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function UlidGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('ulidGenerator.pageTitle')}</title>
        <meta name="description" content={t('ulidGenerator.description')} />
      </Head>
      <UlidGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
