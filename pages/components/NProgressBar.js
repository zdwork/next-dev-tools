import { useEffect } from 'react';
import Router from 'next/router';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import { useTheme } from '@mui/material/styles';
import { lightTheme, darkTheme } from '../../theme';

NProgress.configure({ showSpinner: false });

const NProgressBar = () => {
  const theme = useTheme();
  useEffect(() => {
    // Pick color based on theme mode
    const isDark = theme.palette.mode === 'dark';
    const primaryColor = isDark
      ? darkTheme.palette.text.primary
      : lightTheme.palette.primary.main;
    const style = document.createElement('style');
    style.innerHTML = `
      #nprogress .bar {
        background: ${primaryColor} !important;
        // height: 1px !important;
      }
      #nprogress .peg {
        box-shadow: 0 0 10px ${primaryColor}, 0 0 5px ${primaryColor} !important;
      }
      #nprogress .spinner-icon {
        border-top-color: ${primaryColor} !important;
        border-left-color: ${primaryColor} !important;
      }
    `;
    document.head.appendChild(style);

    const handleStart = () => NProgress.start();
    const handleStop = () => NProgress.done();
    Router.events.on('routeChangeStart', handleStart);
    Router.events.on('routeChangeComplete', handleStop);
    Router.events.on('routeChangeError', handleStop);
    return () => {
      Router.events.off('routeChangeStart', handleStart);
      Router.events.off('routeChangeComplete', handleStop);
      Router.events.off('routeChangeError', handleStop);
      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    };
  }, [theme]);
  return null;
};

export default NProgressBar; 