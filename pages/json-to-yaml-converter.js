import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import JsonToYamlConverter from '../components/JsonToYamlConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function JsonToYamlConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('jsonToYamlConverter.pageTitle')}</title>
        <meta name="description" content={t('jsonToYamlConverter.description')} />
      </Head>
      <JsonToYamlConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
