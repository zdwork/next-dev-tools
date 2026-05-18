import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import MathEvaluator from '../components/MathEvaluator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function MathEvaluatorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('mathEvaluator.pageTitle')}</title>
        <meta name="description" content={t('mathEvaluator.description')} />
      </Head>
      <MathEvaluator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
