'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack, Alert, IconButton
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const SafelinkDecoder = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const result = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return null;
    try {
      const url = new URL(trimmed);
      const decoded = url.searchParams.get('url');
      if (!decoded) {
        return { error: t('safelinkDecoder.noUrlParam') };
      }
      return { original: trimmed, decoded: decodeURIComponent(decoded) };
    } catch {
      return { error: t('safelinkDecoder.invalidUrl') };
    }
  }, [input, t]);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('safelinkDecoder.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          fullWidth
          multiline
          minRows={3}
          label={t('safelinkDecoder.inputLabel')}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="https://xxx.safelinks.protection.outlook.com/?url=https%3A%2F%2Fexample.com&data=..."
          slotProps={{ htmlInput: { style: { fontFamily: 'monospace', fontSize: 13 } } }}
        />
      </Paper>

      {result?.error && (
        <Alert severity="warning" sx={{ mb: 2 }}>{result.error}</Alert>
      )}

      {result && !result.error && (
        <Stack spacing={2}>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {t('safelinkDecoder.originalUrl')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <TextField
                fullWidth
                value={result.original}
                InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 12 } }}
                multiline
                maxRows={3}
                size="small"
              />
              <IconButton onClick={() => handleCopy(result.original)} title={t('common.copy')}>
                <ContentCopyIcon />
              </IconButton>
            </Box>
          </Paper>

          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, borderLeft: `4px solid ${theme.palette.success.main}` }}>
            <Typography variant="subtitle2" color="success.main" gutterBottom fontWeight={600}>
              {t('safelinkDecoder.decodedUrl')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <TextField
                fullWidth
                value={result.decoded}
                InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
                multiline
                maxRows={3}
                size="small"
              />
              <Stack direction="column" spacing={0.5}>
                <IconButton onClick={() => handleCopy(result.decoded)} title={t('common.copy')}>
                  <ContentCopyIcon />
                </IconButton>
                <IconButton
                  onClick={() => window.open(result.decoded, '_blank', 'noopener,noreferrer')}
                  title={t('safelinkDecoder.openUrl')}
                >
                  <OpenInNewIcon />
                </IconButton>
              </Stack>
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

export default SafelinkDecoder;
