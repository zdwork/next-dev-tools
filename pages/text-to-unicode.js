import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import TextToUnicode from '../components/TextToUnicode';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function TextToUnicodePage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('textToUnicode.pageTitle')}</title>
        <meta name="description" content={t('textToUnicode.description')} />
      </Head>
      <TextToUnicode />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
