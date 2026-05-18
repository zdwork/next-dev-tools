import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import DateTimeConverter from '../components/DateTimeConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function DateTimeConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('dateTimeConverter.pageTitle')}</title>
        <meta name="description" content={t('dateTimeConverter.description')} />
      </Head>
      <DateTimeConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
