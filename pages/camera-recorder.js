import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import CameraRecorder from '../components/CameraRecorder';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function CameraRecorderPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('cameraRecorder.pageTitle')}</title>
        <meta name="description" content={t('cameraRecorder.description')} />
      </Head>
      <CameraRecorder />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
