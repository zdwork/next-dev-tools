import { ThemeProvider, CssBaseline } from '@mui/material';
import { appWithTranslation } from 'next-i18next/pages';
import { useState, useEffect } from 'react';
import { lightTheme, darkTheme } from '../theme';
import '../styles/globals.css';
import Layout from '../components/Layout/Layout';
import { getCookie, setCookie } from '../utils/cookie';
import NProgressBar from './components/NProgressBar';
// Google Analytics
import { GoogleAnalytics } from "@next/third-parties/google";
import { GA_MEASUREMENT_ID } from '../config';

function MyApp({ Component, pageProps }) {
  // Theme toggle state
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const theme = getCookie('theme') || 'light';
    setIsDarkMode(theme === 'dark');
    setIsReady(true);
  }, []);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const newMode = !prev;
      setCookie('theme', newMode ? 'dark' : 'light');
      return newMode;
    });
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  // Wait until client theme preference is loaded
  if (!isReady) {
    return null;
  }

  return (
    <ThemeProvider theme={theme}>
      {process.env.NODE_ENV === 'production' && (
        <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
      )}
      <CssBaseline />
      <NProgressBar />
      <Layout onThemeToggle={toggleTheme} isDarkMode={isDarkMode}>
        <Component {...pageProps} />
      </Layout>
    </ThemeProvider>
  );
}

export default appWithTranslation(MyApp);