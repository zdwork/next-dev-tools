import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import MarkdownPreview from '../components/MarkdownPreview/MarkdownPreview';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function MarkdownPreviewPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('markdownPreview.pageTitle')}</title>
      </Head>
      <MarkdownPreview />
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
