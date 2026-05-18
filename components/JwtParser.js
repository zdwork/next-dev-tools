'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack, Alert, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function formatJson(obj) {
  return JSON.stringify(obj, null, 2);
}

function formatTimestamp(ts) {
  try {
    return new Date(ts * 1000).toLocaleString();
  } catch {
    return String(ts);
  }
}

const JwtParser = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const parsed = useMemo(() => {
    const token = input.trim();
    if (!token) return null;
    try {
      const { jwtDecode } = require('jwt-decode');
      const parts = token.split('.');
      if (parts.length !== 3) return { error: true };

      const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
      const payload = jwtDecode(token);

      const displayPayload = { ...payload };
      if (displayPayload.exp) displayPayload['exp (readable)'] = formatTimestamp(displayPayload.exp);
      if (displayPayload.iat) displayPayload['iat (readable)'] = formatTimestamp(displayPayload.iat);
      if (displayPayload.nbf) displayPayload['nbf (readable)'] = formatTimestamp(displayPayload.nbf);

      const isExpired = payload.exp ? Date.now() / 1000 > payload.exp : false;

      return {
        header: formatJson(header),
        payload: formatJson(displayPayload),
        signature: parts[2],
        isExpired,
        expTime: payload.exp ? formatTimestamp(payload.exp) : null,
      };
    } catch {
      return { error: true };
    }
  }, [input]);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('jwtParser.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          fullWidth
          multiline
          minRows={4}
          label={t('jwtParser.inputToken')}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          slotProps={{ htmlInput: { style: { fontFamily: 'monospace', fontSize: 13 } } }}
        />
      </Paper>

      {parsed?.error && (
        <Alert severity="error" sx={{ mb: 2 }}>{t('jwtParser.invalidToken')}</Alert>
      )}

      {parsed && !parsed.error && (
        <Stack spacing={2}>
          {parsed.isExpired && (
            <Alert severity="warning">
              {t('jwtParser.expired')} {parsed.expTime}
            </Alert>
          )}
          {!parsed.isExpired && parsed.expTime && (
            <Alert severity="success">
              {t('jwtParser.valid')} · {t('jwtParser.expiresAt')} {parsed.expTime}
            </Alert>
          )}

          {[
            { label: t('jwtParser.header'), value: parsed.header, color: '#e74c3c' },
            { label: t('jwtParser.payload'), value: parsed.payload, color: '#9b59b6' },
            { label: t('jwtParser.signature'), value: parsed.signature, color: '#3498db' },
          ].map(({ label, value, color }) => (
            <Paper key={label} elevation={2} sx={{ p: isMobile ? 2 : 3, borderLeft: `4px solid ${color}` }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle1" fontWeight={600} sx={{ color }}>{label}</Typography>
                <Button size="small" variant="outlined" startIcon={<ContentCopyIcon />} onClick={() => handleCopy(value)}>
                  {t('common.copy')}
                </Button>
              </Box>
              <TextField
                fullWidth multiline
                value={value}
                InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
              />
            </Paper>
          ))}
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

export default JwtParser;
