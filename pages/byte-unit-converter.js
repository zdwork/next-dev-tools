import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import ByteUnitConverter from '../components/ByteUnitConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function ByteUnitConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('byteUnitConverter.pageTitle')}</title>
        <meta name="description" content={t('byteUnitConverter.description')} />
      </Head>
      <ByteUnitConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
