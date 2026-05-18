import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import YamlViewer from '../components/YamlViewer';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function YamlViewerPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('yamlViewer.pageTitle')}</title>
        <meta name="description" content={t('yamlViewer.description')} />
      </Head>
      <YamlViewer />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
