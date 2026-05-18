'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, Select, MenuItem, FormControl, InputLabel,
  ToggleButton, ToggleButtonGroup, Stack, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import CryptoJS from 'crypto-js';

const ALGORITHMS = ['AES', 'TripleDES', 'Rabbit', 'RC4Drop'];

const encryptText = (text, password, algorithm) => {
  switch (algorithm) {
    case 'AES': return CryptoJS.AES.encrypt(text, password).toString();
    case 'TripleDES': return CryptoJS.TripleDES.encrypt(text, password).toString();
    case 'Rabbit': return CryptoJS.Rabbit.encrypt(text, password).toString();
    case 'RC4Drop': return CryptoJS.RC4Drop.encrypt(text, password).toString();
    default: return '';
  }
};

const decryptText = (ciphertext, password, algorithm) => {
  try {
    let bytes;
    switch (algorithm) {
      case 'AES': bytes = CryptoJS.AES.decrypt(ciphertext, password); break;
      case 'TripleDES': bytes = CryptoJS.TripleDES.decrypt(ciphertext, password); break;
      case 'Rabbit': bytes = CryptoJS.Rabbit.decrypt(ciphertext, password); break;
      case 'RC4Drop': bytes = CryptoJS.RC4Drop.decrypt(ciphertext, password); break;
      default: return '';
    }
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return null;
  }
};

const Encryption = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [mode, setMode] = useState('encrypt');
  const [algorithm, setAlgorithm] = useState('AES');
  const [inputText, setInputText] = useState('');
  const [password, setPassword] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleProcess = useCallback(() => {
    setError('');
    setOutput('');
    if (!inputText || !password) return;
    if (mode === 'encrypt') {
      try {
        const result = encryptText(inputText, password, algorithm);
        setOutput(result);
      } catch {
        setError(t('encryption.encryptError'));
      }
    } else {
      const result = decryptText(inputText, password, algorithm);
      if (result === null || result === '') {
        setError(t('encryption.decryptError'));
      } else {
        setOutput(result);
      }
    }
  }, [inputText, password, mode, algorithm, t]);

  const handleSwap = useCallback(() => {
    setInputText(output);
    setOutput('');
    setMode(prev => prev === 'encrypt' ? 'decrypt' : 'encrypt');
  }, [output]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('encryption.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, alignItems: { xs: 'stretch', sm: 'center' } }}>
            <ToggleButtonGroup
              value={mode}
              exclusive
              onChange={(_, v) => { if (v) setMode(v); }}
              size="small"
            >
              <ToggleButton value="encrypt">{t('encryption.encrypt')}</ToggleButton>
              <ToggleButton value="decrypt">{t('encryption.decrypt')}</ToggleButton>
            </ToggleButtonGroup>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>{t('encryption.algorithm')}</InputLabel>
              <Select value={algorithm} label={t('encryption.algorithm')} onChange={e => setAlgorithm(e.target.value)}>
                {ALGORITHMS.map(a => <MenuItem key={a} value={a}>{a}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>

          <TextField
            label={mode === 'encrypt' ? t('encryption.plaintext') : t('encryption.ciphertext')}
            multiline
            minRows={4}
            maxRows={10}
            fullWidth
            value={inputText}
            onChange={e => setInputText(e.target.value)}
          />

          <TextField
            label={t('encryption.password')}
            type="password"
            fullWidth
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="off"
          />

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" onClick={handleProcess} disabled={!inputText || !password} sx={{ flex: 1 }}>
              {mode === 'encrypt' ? t('encryption.encryptButton') : t('encryption.decryptButton')}
            </Button>
            <Tooltip title={t('encryption.swap')}>
              <span>
                <IconButton onClick={handleSwap} disabled={!output}>
                  <SwapHorizIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Stack>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {output && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <TextField
              multiline
              minRows={3}
              maxRows={10}
              fullWidth
              value={output}
              InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13, wordBreak: 'break-all' } }}
              label={mode === 'encrypt' ? t('encryption.ciphertext') : t('encryption.plaintext')}
            />
            <Tooltip title={t('common.copy')}>
              <IconButton onClick={() => handleCopy(output)} sx={{ mt: 1 }}>
                <ContentCopyIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Paper>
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

export default Encryption;
