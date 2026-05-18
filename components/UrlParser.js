'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const UrlParser = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const parsed = useMemo(() => {
    if (!input.trim()) return null;
    try {
      const url = new URL(input.trim());
      const params = [];
      url.searchParams.forEach((value, key) => params.push({ key, value }));
      return {
        protocol: url.protocol,
        username: url.username,
        password: url.password,
        hostname: url.hostname,
        port: url.port,
        pathname: url.pathname,
        search: url.search,
        hash: url.hash,
        params,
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

  const fields = parsed && !parsed.error ? [
    { label: t('urlParser.protocol'), value: parsed.protocol },
    { label: t('urlParser.username'), value: parsed.username },
    { label: t('urlParser.password'), value: parsed.password },
    { label: t('urlParser.hostname'), value: parsed.hostname },
    { label: t('urlParser.port'), value: parsed.port },
    { label: t('urlParser.pathname'), value: parsed.pathname },
    { label: t('urlParser.search'), value: parsed.search },
    { label: t('urlParser.hash'), value: parsed.hash },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('urlParser.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          fullWidth label={t('urlParser.inputUrl')}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="https://user:pass@example.com:8080/path?key=value#hash"
          slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
        />
      </Paper>

      {parsed?.error && (
        <Alert severity="error" sx={{ mb: 2 }}>{t('urlParser.invalidUrl')}</Alert>
      )}

      {parsed && !parsed.error && (
        <Stack spacing={2}>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle1" gutterBottom fontWeight={600}>{t('urlParser.parts')}</Typography>
            <Stack spacing={1}>
              {fields.map(({ label, value }) => (
                <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="body2" sx={{ minWidth: 100, color: 'text.secondary', fontWeight: 500 }}>{label}</Typography>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' }}>{value || '-'}</Typography>
                  {value && (
                    <IconButton size="small" onClick={() => handleCopy(value)}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              ))}
            </Stack>
          </Paper>

          {parsed.params.length > 0 && (
            <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
              <Typography variant="subtitle1" gutterBottom fontWeight={600}>{t('urlParser.queryParams')}</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('urlParser.key')}</TableCell>
                      <TableCell>{t('urlParser.value')}</TableCell>
                      <TableCell width={50}></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {parsed.params.map(({ key, value }, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ fontFamily: 'monospace' }}>{key}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>{value}</TableCell>
                        <TableCell>
                          <IconButton size="small" onClick={() => handleCopy(value)}>
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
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

export default UrlParser;
