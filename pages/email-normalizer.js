import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import EmailNormalizer from '../components/EmailNormalizer';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function EmailNormalizerPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('emailNormalizer.pageTitle')}</title>
        <meta name="description" content={t('emailNormalizer.description')} />
      </Head>
      <EmailNormalizer />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
