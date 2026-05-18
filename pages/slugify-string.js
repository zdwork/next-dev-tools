import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import SlugifyString from '../components/SlugifyString';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function SlugifyStringPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('slugifyString.pageTitle')}</title>
        <meta name="description" content={t('slugifyString.description')} />
      </Head>
      <SlugifyString />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
