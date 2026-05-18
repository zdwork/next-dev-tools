import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import SvgPlaceholderGenerator from '../components/SvgPlaceholderGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function SvgPlaceholderGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('svgPlaceholderGenerator.pageTitle')}</title>
        <meta name="description" content={t('svgPlaceholderGenerator.description')} />
      </Head>
      <SvgPlaceholderGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
