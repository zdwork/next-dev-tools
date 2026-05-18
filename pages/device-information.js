import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import DeviceInformation from '../components/DeviceInformation';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function DeviceInformationPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('deviceInformation.pageTitle')}</title>
        <meta name="description" content={t('deviceInformation.description')} />
      </Head>
      <DeviceInformation />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
