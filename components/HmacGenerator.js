'use client';
import React, { useState, useMemo } from 'react';
import {
  Container, Box, Typography, Paper, TextField, IconButton,
  Snackbar, Tooltip, Select, MenuItem, FormControl, InputLabel, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import CryptoJS from 'crypto-js';

const ALGORITHMS = [
  { label: 'MD5', fn: (text, key) => CryptoJS.HmacMD5(text, key).toString() },
  { label: 'SHA-1', fn: (text, key) => CryptoJS.HmacSHA1(text, key).toString() },
  { label: 'SHA-256', fn: (text, key) => CryptoJS.HmacSHA256(text, key).toString() },
  { label: 'SHA-384', fn: (text, key) => CryptoJS.HmacSHA384(text, key).toString() },
  { label: 'SHA-512', fn: (text, key) => CryptoJS.HmacSHA512(text, key).toString() },
];

const HmacGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [inputText, setInputText] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [algorithm, setAlgorithm] = useState('SHA-256');

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  const result = useMemo(() => {
    if (!inputText || !secretKey) return '';
    const algo = ALGORITHMS.find(a => a.label === algorithm);
    if (!algo) return '';
    try {
      return algo.fn(inputText, secretKey);
    } catch {
      return 'Error';
    }
  }, [inputText, secretKey, algorithm]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('hmacGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            label={t('hmacGenerator.inputText')}
            multiline
            minRows={3}
            maxRows={8}
            fullWidth
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder={t('hmacGenerator.inputPlaceholder')}
          />
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <TextField
              label={t('hmacGenerator.secretKey')}
              fullWidth
              value={secretKey}
              onChange={e => setSecretKey(e.target.value)}
              placeholder={t('hmacGenerator.keyPlaceholder')}
            />
            <FormControl size="small" sx={{ minWidth: 160, flexShrink: 0 }}>
              <InputLabel>{t('hmacGenerator.algorithm')}</InputLabel>
              <Select value={algorithm} label={t('hmacGenerator.algorithm')} onChange={e => setAlgorithm(e.target.value)}>
                {ALGORITHMS.map(a => <MenuItem key={a.label} value={a.label}>{a.label}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Typography variant="subtitle2" gutterBottom color="text.secondary">
          {t('hmacGenerator.result')}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TextField
            value={result}
            fullWidth
            InputProps={{
              readOnly: true,
              sx: { fontFamily: 'monospace', fontSize: isMobile ? 12 : 14 },
            }}
            placeholder={t('hmacGenerator.resultPlaceholder')}
          />
          <Tooltip title={t('common.copy')}>
            <span>
              <IconButton onClick={() => handleCopy(result)} disabled={!result}>
                <ContentCopyIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Paper>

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

export default HmacGenerator;
