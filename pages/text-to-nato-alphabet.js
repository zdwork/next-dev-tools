import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import TextToNatoAlphabet from '../components/TextToNatoAlphabet';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function TextToNatoAlphabetPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('textToNatoAlphabet.pageTitle')}</title>
        <meta name="description" content={t('textToNatoAlphabet.description')} />
      </Head>
      <TextToNatoAlphabet />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
