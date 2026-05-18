import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import CaseConverter from '../components/CaseConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function CaseConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('caseConverter.pageTitle')}</title>
        <meta name="description" content={t('caseConverter.description')} />
      </Head>
      <CaseConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
