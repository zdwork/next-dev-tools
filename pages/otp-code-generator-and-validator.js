import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import OtpCodeGeneratorAndValidator from '../components/OtpCodeGeneratorAndValidator';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function OtpCodeGeneratorAndValidatorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('otpCodeGeneratorAndValidator.pageTitle')}</title>
        <meta name="description" content={t('otpCodeGeneratorAndValidator.description')} />
      </Head>
      <OtpCodeGeneratorAndValidator />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
