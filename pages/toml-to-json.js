import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import TomlToJson from '../components/TomlToJson';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function TomlToJsonPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('tomlToJson.pageTitle')}</title>
        <meta name="description" content={t('tomlToJson.description')} />
      </Head>
      <TomlToJson />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
