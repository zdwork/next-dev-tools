'use client';
import React, { useState, useCallback, useEffect } from 'react';
import {
  Container, Box, Typography, Paper, Button, IconButton,
  Snackbar, Tooltip, Select, MenuItem, FormControl, InputLabel,
  TextField, CircularProgress, Stack, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const KEY_SIZES = [1024, 2048, 4096];

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function wrapPem(base64, type) {
  const lines = base64.match(/.{1,64}/g) || [];
  return `-----BEGIN ${type}-----\n${lines.join('\n')}\n-----END ${type}-----`;
}

async function generateRsaKeyPair(modulusLength) {
  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt']
  );
  const [publicKeyBuf, privateKeyBuf] = await Promise.all([
    window.crypto.subtle.exportKey('spki', keyPair.publicKey),
    window.crypto.subtle.exportKey('pkcs8', keyPair.privateKey),
  ]);
  return {
    publicKey: wrapPem(arrayBufferToBase64(publicKeyBuf), 'PUBLIC KEY'),
    privateKey: wrapPem(arrayBufferToBase64(privateKeyBuf), 'PRIVATE KEY'),
  };
}

const RsaKeyPairGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [keySize, setKeySize] = useState(2048);
  const [publicKey, setPublicKey] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError('');
    setPublicKey('');
    setPrivateKey('');
    try {
      const { publicKey: pub, privateKey: priv } = await generateRsaKeyPair(keySize);
      setPublicKey(pub);
      setPrivateKey(priv);
    } catch (err) {
      setError(t('rsaKeyPairGenerator.generateError') + ': ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [keySize, t]);

  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('rsaKeyPairGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>{t('rsaKeyPairGenerator.keySize')}</InputLabel>
            <Select
              value={keySize}
              label={t('rsaKeyPairGenerator.keySize')}
              onChange={e => setKeySize(Number(e.target.value))}
            >
              {KEY_SIZES.map(s => (
                <MenuItem key={s} value={s}>{s} bit</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <RefreshIcon />}
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? t('rsaKeyPairGenerator.generating') : t('rsaKeyPairGenerator.generate')}
          </Button>
        </Stack>
        {keySize === 4096 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            {t('rsaKeyPairGenerator.slowWarning')}
          </Alert>
        )}
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {publicKey && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>{t('rsaKeyPairGenerator.publicKey')}</Typography>
            <Tooltip title={t('common.copy')}>
              <IconButton size="small" onClick={() => handleCopy(publicKey)}>
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
          <TextField
            multiline
            fullWidth
            value={publicKey}
            InputProps={{
              readOnly: true,
              sx: { fontFamily: 'monospace', fontSize: isMobile ? 11 : 12 },
            }}
          />
        </Paper>
      )}

      {privateKey && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>{t('rsaKeyPairGenerator.privateKey')}</Typography>
            <Tooltip title={t('common.copy')}>
              <IconButton size="small" onClick={() => handleCopy(privateKey)}>
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
          <TextField
            multiline
            fullWidth
            value={privateKey}
            InputProps={{
              readOnly: true,
              sx: { fontFamily: 'monospace', fontSize: isMobile ? 11 : 12 },
            }}
          />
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

export default RsaKeyPairGenerator;
