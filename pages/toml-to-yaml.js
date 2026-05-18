import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import TomlToYaml from '../components/TomlToYaml';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function TomlToYamlPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('tomlToYaml.pageTitle')}</title>
        <meta name="description" content={t('tomlToYaml.description')} />
      </Head>
      <TomlToYaml />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
