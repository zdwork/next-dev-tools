import { useEffect } from 'react';
import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function ExcalidrawPage() {
  const { t } = useTranslation();

  useEffect(() => {
    // Redirect to external URL
    window.location.href = 'https://excalidraw.cn';
  }, []);

  return (
    <>
      <Head>
        <title>{t('excalidraw.pageTitle')}</title>
      </Head>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <p>{t('excalidraw.redirecting')}</p>
      </div>
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return {
    props: {
      ...(await serverSideTranslations(lang, ['translation'])),
    },
  };
}
