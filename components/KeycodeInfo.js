'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, Snackbar, Stack, Chip, Divider, IconButton
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const KeycodeInfo = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [keyInfo, setKeyInfo] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setKeyInfo({
        key: e.key,
        code: e.code,
        keyCode: e.keyCode,
        which: e.which,
        charCode: e.charCode,
        location: e.location,
        shiftKey: e.shiftKey,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        metaKey: e.metaKey,
      });
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const locationNames = ['Standard', 'Left', 'Right', 'Numpad'];

  const infoRows = keyInfo ? [
    { label: 'Key', value: keyInfo.key },
    { label: 'Code', value: keyInfo.code },
    { label: 'KeyCode', value: keyInfo.keyCode },
    { label: 'Which', value: keyInfo.which },
    { label: 'Char Code', value: keyInfo.charCode },
    { label: 'Location', value: `${keyInfo.location} (${locationNames[keyInfo.location] || 'Unknown'})` },
  ] : [];

  const modifiers = keyInfo ? [
    { label: 'Shift', active: keyInfo.shiftKey },
    { label: 'Ctrl', active: keyInfo.ctrlKey },
    { label: 'Alt', active: keyInfo.altKey },
    { label: 'Meta', active: keyInfo.metaKey },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('keycodeInfo.title')}
      </Typography>

      <Paper
        elevation={2}
        sx={{
          p: isMobile ? 3 : 5,
          mb: 3,
          textAlign: 'center',
          border: `2px dashed ${keyInfo ? theme.palette.primary.main : theme.palette.divider}`,
          cursor: 'default',
          userSelect: 'none',
          minHeight: 120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 1,
        }}
        tabIndex={0}
      >
        {keyInfo ? (
          <>
            <Typography variant={isMobile ? 'h3' : 'h2'} sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
              {keyInfo.key === ' ' ? t('keycodeInfo.space') : keyInfo.key}
            </Typography>
            <Typography variant="body2" color="text.secondary">{keyInfo.code}</Typography>
          </>
        ) : (
          <>
            <KeyboardIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
            <Typography color="text.secondary">{t('keycodeInfo.prompt')}</Typography>
          </>
        )}
      </Paper>

      {keyInfo && (
        <Stack spacing={2}>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('keycodeInfo.details')}</Typography>
            <Stack spacing={0.5}>
              {infoRows.map(({ label, value }) => (
                <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
                  <Typography variant="body2" sx={{ minWidth: 100, color: 'text.secondary', fontWeight: 500 }}>
                    {label}
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', flex: 1 }}>{String(value)}</Typography>
                  <IconButton size="small" onClick={() => handleCopy(value)}>
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Stack>
          </Paper>

          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('keycodeInfo.modifiers')}</Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {modifiers.map(({ label, active }) => (
                <Chip
                  key={label}
                  label={label}
                  color={active ? 'primary' : 'default'}
                  variant={active ? 'filled' : 'outlined'}
                />
              ))}
            </Box>
          </Paper>
        </Stack>
      )}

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

export default KeycodeInfo;
