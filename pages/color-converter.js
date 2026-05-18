import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import ColorConverter from '../components/ColorConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function ColorConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('colorConverter.pageTitle')}</title>
        <meta name="description" content={t('colorConverter.description')} />
      </Head>
      <ColorConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
