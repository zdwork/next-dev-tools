import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import RomanNumeralConverter from '../components/RomanNumeralConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function RomanNumeralConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('romanNumeralConverter.pageTitle')}</title>
        <meta name="description" content={t('romanNumeralConverter.description')} />
      </Head>
      <RomanNumeralConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
