import Head from 'next/head';
import { useTranslation } from 'next-i18next/pages';
import DockerRunToDockerComposeConverter from '../components/DockerRunToDockerComposeConverter';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { getLangFromReq } from '../utils/locale';

export default function DockerRunToDockerComposeConverterPage() {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{t('dockerRunToDockerComposeConverter.pageTitle')}</title>
        <meta name="description" content={t('dockerRunToDockerComposeConverter.description')} />
      </Head>
      <DockerRunToDockerComposeConverter />
    </>
  );
}

export async function getServerSideProps({ req, locale, defaultLocale }) {
  const lang = getLangFromReq(req, locale, defaultLocale);
  return { props: { ...(await serverSideTranslations(lang, ['translation'])) } };
}
