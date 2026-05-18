import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import SafelinkDecoder from '../components/SafelinkDecoder';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function SafelinkDecoderPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('safelinkDecoder.pageTitle')}</title>
        <meta name="description" content={t('safelinkDecoder.description')} />
      </Head>
      <SafelinkDecoder />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
