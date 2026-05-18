'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, FormControlLabel, Checkbox, Slider, Switch, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const CHARS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
  urlSafeSymbols: '-._~',
};

function generateToken(length, options) {
  const { uppercase, lowercase, digits, symbols, urlSafe } = options;
  let pool = '';
  if (uppercase) pool += CHARS.uppercase;
  if (lowercase) pool += CHARS.lowercase;
  if (digits) pool += CHARS.digits;
  if (symbols) pool += urlSafe ? CHARS.urlSafeSymbols : CHARS.symbols;
  if (!pool) pool = CHARS.lowercase + CHARS.digits;

  const arr = new Uint8Array(length);
  window.crypto.getRandomValues(arr);
  return Array.from(arr).map(b => pool[b % pool.length]).join('');
}

const TokenGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [length, setLength] = useState(64);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(false);
  const [urlSafe, setUrlSafe] = useState(false);
  const [token, setToken] = useState('');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleGenerate = useCallback(() => {
    const result = generateToken(length, { uppercase, lowercase, digits, symbols, urlSafe });
    setToken(result);
  }, [length, uppercase, lowercase, digits, symbols, urlSafe]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('tokenGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              {t('tokenGenerator.length')}: {length}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Slider
                min={1}
                max={512}
                value={length}
                onChange={(_, v) => setLength(v)}
                valueLabelDisplay="auto"
                sx={{ flex: 1 }}
              />
              <TextField
                type="number"
                size="small"
                value={length}
                onChange={e => setLength(Math.max(1, Math.min(512, Number(e.target.value) || 1)))}
                slotProps={{ htmlInput: { min: 1, max: 512 } }}
                sx={{ width: 80 }}
              />
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <FormControlLabel
              control={<Checkbox checked={uppercase} onChange={e => setUppercase(e.target.checked)} />}
              label={t('tokenGenerator.uppercase')}
            />
            <FormControlLabel
              control={<Checkbox checked={lowercase} onChange={e => setLowercase(e.target.checked)} />}
              label={t('tokenGenerator.lowercase')}
            />
            <FormControlLabel
              control={<Checkbox checked={digits} onChange={e => setDigits(e.target.checked)} />}
              label={t('tokenGenerator.digits')}
            />
            <FormControlLabel
              control={<Checkbox checked={symbols} onChange={e => setSymbols(e.target.checked)} />}
              label={t('tokenGenerator.symbols')}
            />
          </Box>

          <FormControlLabel
            control={<Switch checked={urlSafe} onChange={e => setUrlSafe(e.target.checked)} />}
            label={t('tokenGenerator.urlSafe')}
          />
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <TextField
          multiline
          minRows={3}
          maxRows={8}
          fullWidth
          value={token}
          InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13, wordBreak: 'break-all' } }}
          placeholder={t('tokenGenerator.outputPlaceholder')}
        />
        <Box sx={{ display: 'flex', gap: 1, mt: 1.5, justifyContent: 'flex-end' }}>
          <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={() => handleCopy(token)} disabled={!token}>
            {t('common.copy')}
          </Button>
          <Button variant="contained" startIcon={<RefreshIcon />} onClick={handleGenerate}>
            {t('tokenGenerator.generate')}
          </Button>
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

export default TokenGenerator;
