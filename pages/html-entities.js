import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import HtmlEntities from '../components/HtmlEntities';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function HtmlEntitiesPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('htmlEntities.pageTitle')}</title>
        <meta name="description" content={t('htmlEntities.description')} />
      </Head>
      <HtmlEntities />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
