import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import YamlToToml from '../components/YamlToToml';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function YamlToTomlPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('yamlToToml.pageTitle')}</title>
        <meta name="description" content={t('yamlToToml.description')} />
      </Head>
      <YamlToToml />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
