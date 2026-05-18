import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import LoremIpsumGenerator from '../components/LoremIpsumGenerator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function LoremIpsumGeneratorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('loremIpsumGenerator.pageTitle')}</title>
        <meta name="description" content={t('loremIpsumGenerator.description')} />
      </Head>
      <LoremIpsumGenerator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
