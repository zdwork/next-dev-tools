import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import HttpStatusCodes from '../components/HttpStatusCodes';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function HttpStatusCodesPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('httpStatusCodes.pageTitle')}</title>
        <meta name="description" content={t('httpStatusCodes.description')} />
      </Head>
      <HttpStatusCodes />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
