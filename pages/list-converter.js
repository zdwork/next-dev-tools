import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import ListConverter from '../components/ListConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function ListConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('listConverter.pageTitle')}</title>
        <meta name="description" content={t('listConverter.description')} />
      </Head>
      <ListConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
