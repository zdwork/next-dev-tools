import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import TextToBinary from '../components/TextToBinary';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function TextToBinaryPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('textToBinary.pageTitle')}</title>
        <meta name="description" content={t('textToBinary.description')} />
      </Head>
      <TextToBinary />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
