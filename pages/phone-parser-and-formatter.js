import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import PhoneParserAndFormatter from '../components/PhoneParserAndFormatter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function PhoneParserAndFormatterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('phoneParserAndFormatter.pageTitle')}</title>
        <meta name="description" content={t('phoneParserAndFormatter.description')} />
      </Head>
      <PhoneParserAndFormatter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
