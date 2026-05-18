'use client';
import React, { useState, useMemo } from 'react';
import {
  Container, Box, Typography, Paper, TextField, IconButton,
  Snackbar, Tooltip, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import CryptoJS from 'crypto-js';

const ALGORITHMS = [
  { key: 'MD5', fn: text => CryptoJS.MD5(text).toString() },
  { key: 'SHA-1', fn: text => CryptoJS.SHA1(text).toString() },
  { key: 'SHA-256', fn: text => CryptoJS.SHA256(text).toString() },
  { key: 'SHA-384', fn: text => CryptoJS.SHA384(text).toString() },
  { key: 'SHA-512', fn: text => CryptoJS.SHA512(text).toString() },
];

const HashText = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [inputText, setInputText] = useState('');

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  const hashes = useMemo(() => {
    if (!inputText) return ALGORITHMS.map(a => ({ ...a, value: '' }));
    return ALGORITHMS.map(a => {
      try {
        return { ...a, value: a.fn(inputText) };
      } catch {
        return { ...a, value: 'Error' };
      }
    });
  }, [inputText]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('hashText.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          label={t('hashText.inputLabel')}
          multiline
          minRows={3}
          maxRows={8}
          fullWidth
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          placeholder={t('hashText.inputPlaceholder')}
        />
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        {hashes.map((algo, idx) => (
          <Box key={algo.key}>
            {idx > 0 && <Divider sx={{ my: 1.5 }} />}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  minWidth: isMobile ? 60 : 80,
                  color: theme.palette.text.secondary,
                  flexShrink: 0,
                }}
              >
                {algo.key}
              </Typography>
              <TextField
                value={algo.value}
                size="small"
                fullWidth
                InputProps={{
                  readOnly: true,
                  sx: {
                    fontFamily: 'monospace',
                    fontSize: isMobile ? 11 : 13,
                    wordBreak: 'break-all',
                  },
                }}
                placeholder={t('hashText.hashPlaceholder')}
              />
              <Tooltip title={t('common.copy')}>
                <span>
                  <IconButton
                    size="small"
                    onClick={() => handleCopy(algo.value)}
                    disabled={!algo.value}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          </Box>
        ))}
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

export default HashText;
