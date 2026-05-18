import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import HtmlWysiwygEditor from '../components/HtmlWysiwygEditor';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function HtmlWysiwygEditorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('htmlWysiwygEditor.pageTitle')}</title>
        <meta name="description" content={t('htmlWysiwygEditor.description')} />
      </Head>
      <HtmlWysiwygEditor />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
