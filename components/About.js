import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import Footer from './Footer';

const About = () => {
  const { t } = useTranslation();
  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      background: theme => theme.palette.background.default,
    }}>
      <Box sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 1, sm: 2 },
        py: { xs: 2, sm: 4 },
        minHeight: { xs: '60vh', sm: '70vh' },
        background: 'none',
      }}>
        <Paper elevation={4} sx={{
          maxWidth: 640,
          width: '100%',
          p: { xs: 3, sm: 6 },
          borderRadius: 4,
          boxShadow: '0 4px 24px 0 rgba(0,0,0,0.08)',
          background: theme => theme.palette.background.paper,
          color: theme => theme.palette.text.primary,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <Typography variant="h3" component="h1" gutterBottom align="center" sx={{ fontWeight: 700, letterSpacing: 1, mb: 2 }}>
            {t('about.title')}
          </Typography>
          <Typography variant="body1" sx={{ mt: 1, mb: 2, fontSize: { xs: 16, sm: 18 }, lineHeight: 1.8, color: 'text.primary', textAlign: 'center' }}>
            {t('about.mission')}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" align="center" sx={{ mt: 1, fontStyle: 'italic', fontSize: { xs: 14, sm: 16 } }}>
            {t('about.slogan')}
          </Typography>
        </Paper>
      </Box>
      <Box sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1,
      }}>
        <Footer />
      </Box>
    </Box>
  );
};

export default About; 