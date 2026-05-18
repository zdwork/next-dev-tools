import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import UuidGenerator from '../components/UuidGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function UuidGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('uuidGenerator.pageTitle')}</title>
        <meta name="description" content={t('uuidGenerator.description')} />
      </Head>
      <UuidGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
