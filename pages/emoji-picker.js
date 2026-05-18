import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import EmojiPicker from '../components/EmojiPicker';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function EmojiPickerPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('emojiPicker.pageTitle')}</title>
        <meta name="description" content={t('emojiPicker.description')} />
      </Head>
      <EmojiPicker />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
