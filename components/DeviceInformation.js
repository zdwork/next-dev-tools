'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, IconButton, Snackbar, Stack, Grid, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const InfoRow = ({ label, value, onCopy }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, py: 0.5 }}>
    <Typography variant="body2" sx={{ minWidth: 160, color: 'text.secondary', fontWeight: 500, flexShrink: 0 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' }}>
      {String(value ?? '-')}
    </Typography>
    {value != null && value !== '' && (
      <IconButton size="small" onClick={() => onCopy(String(value))} sx={{ flexShrink: 0 }}>
        <ContentCopyIcon fontSize="small" />
      </IconButton>
    )}
  </Box>
);

const DeviceInformation = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [info, setInfo] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const collectInfo = useCallback(() => {
    if (typeof window === 'undefined') return;
    setInfo({
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      cookieEnabled: String(navigator.cookieEnabled),
      onLine: String(navigator.onLine),
      touchSupport: String('ontouchstart' in window || navigator.maxTouchPoints > 0),
      screenWidth: screen.width,
      screenHeight: screen.height,
      colorDepth: screen.colorDepth,
      pixelRatio: window.devicePixelRatio,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    });
  }, []);

  useEffect(() => { collectInfo(); }, [collectInfo]);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const sections = info ? [
    {
      title: t('deviceInformation.browser'),
      rows: [
        { label: t('deviceInformation.userAgent'), value: info.userAgent },
        { label: t('deviceInformation.language'), value: info.language },
        { label: t('deviceInformation.cookieEnabled'), value: info.cookieEnabled },
        { label: t('deviceInformation.onlineStatus'), value: info.onLine },
      ],
    },
    {
      title: t('deviceInformation.screen'),
      rows: [
        { label: t('deviceInformation.resolution'), value: `${info.screenWidth} × ${info.screenHeight}` },
        { label: t('deviceInformation.colorDepth'), value: `${info.colorDepth} bit` },
        { label: t('deviceInformation.pixelRatio'), value: info.pixelRatio },
        { label: t('deviceInformation.viewport'), value: `${info.viewportWidth} × ${info.viewportHeight}` },
      ],
    },
    {
      title: t('deviceInformation.device'),
      rows: [
        { label: t('deviceInformation.platform'), value: info.platform },
        { label: t('deviceInformation.touchSupport'), value: info.touchSupport },
      ],
    },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 3 }}>
        <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center">
          {t('deviceInformation.title')}
        </Typography>
        <IconButton onClick={collectInfo} title={t('deviceInformation.refresh')}>
          <RefreshIcon />
        </IconButton>
      </Box>

      {!info && (
        <Typography align="center" color="text.secondary">{t('deviceInformation.loading')}</Typography>
      )}

      <Stack spacing={2}>
        {sections.map(section => (
          <Paper key={section.title} elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>{section.title}</Typography>
            {section.rows.map(row => (
              <InfoRow key={row.label} label={row.label} value={row.value} onCopy={handleCopy} />
            ))}
          </Paper>
        ))}
      </Stack>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Container>
  );
};

export default DeviceInformation;
