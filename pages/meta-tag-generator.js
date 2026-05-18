import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import MetaTagGenerator from '../components/MetaTagGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function MetaTagGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('metaTagGenerator.pageTitle')}</title>
        <meta name="description" content={t('metaTagGenerator.description')} />
      </Head>
      <MetaTagGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
