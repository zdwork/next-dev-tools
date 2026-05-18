import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import IntegerBaseConverter from '../components/IntegerBaseConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function IntegerBaseConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('integerBaseConverter.pageTitle')}</title>
        <meta name="description" content={t('integerBaseConverter.description')} />
      </Head>
      <IntegerBaseConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
