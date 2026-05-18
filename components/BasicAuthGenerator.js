'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const BasicAuthGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const base64Value = useMemo(() => {
    if (!username && !password) return '';
    return btoa(`${username}:${password}`);
  }, [username, password]);

  const headerValue = useMemo(() => {
    if (!base64Value) return '';
    return `Authorization: Basic ${base64Value}`;
  }, [base64Value]);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('basicAuthGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            label={t('basicAuthGenerator.username')}
            value={username}
            onChange={e => setUsername(e.target.value)}
            autoComplete="off"
          />
          <TextField
            fullWidth
            label={t('basicAuthGenerator.password')}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </Stack>
      </Paper>

      {base64Value && (
        <Stack spacing={2}>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {t('basicAuthGenerator.base64Label')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                fullWidth
                value={base64Value}
                InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
                size="small"
              />
              <Button
                variant="outlined"
                startIcon={<ContentCopyIcon />}
                onClick={() => handleCopy(base64Value)}
                sx={{ whiteSpace: 'nowrap' }}
              >
                {t('common.copy')}
              </Button>
            </Box>
          </Paper>

          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {t('basicAuthGenerator.headerLabel')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                fullWidth
                value={headerValue}
                InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
                size="small"
              />
              <Button
                variant="contained"
                startIcon={<ContentCopyIcon />}
                onClick={() => handleCopy(headerValue)}
                sx={{ whiteSpace: 'nowrap' }}
              >
                {t('common.copy')}
              </Button>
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

export default BasicAuthGenerator;
