import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import YamlToJsonConverter from '../components/YamlToJsonConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function YamlToJsonConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('yamlToJsonConverter.pageTitle')}</title>
        <meta name="description" content={t('yamlToJsonConverter.description')} />
      </Head>
      <YamlToJsonConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
