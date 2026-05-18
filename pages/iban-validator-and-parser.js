import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import IbanValidatorAndParser from '../components/IbanValidatorAndParser';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function IbanValidatorAndParserPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('ibanValidatorAndParser.pageTitle')}</title>
        <meta name="description" content={t('ibanValidatorAndParser.description')} />
      </Head>
      <IbanValidatorAndParser />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
