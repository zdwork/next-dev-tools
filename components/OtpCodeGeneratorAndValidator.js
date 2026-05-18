'use client';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack,
  Tabs, Tab, LinearProgress, Alert, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const OtpCodeGeneratorAndValidator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tab, setTab] = useState(0);

  // Generate mode
  const [genSecret, setGenSecret] = useState('JBSWY3DPEHPK3PXP');
  const [currentCode, setCurrentCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [genError, setGenError] = useState('');

  // Validate mode
  const [valSecret, setValSecret] = useState('');
  const [valToken, setValToken] = useState('');
  const [valResult, setValResult] = useState(null);

  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const generateCode = useCallback(async (secret) => {
    if (!secret) return;
    try {
      const { default: OTPAuth } = await import('otpauth');
      const totp = new OTPAuth.TOTP({
        secret: OTPAuth.Secret.fromBase32(secret.replace(/\s/g, '').toUpperCase()),
        algorithm: 'SHA1',
        digits: 6,
        period: 30,
      });
      setCurrentCode(totp.generate());
      setGenError('');
    } catch (e) {
      setGenError(t('otpCodeGeneratorAndValidator.invalidSecret'));
      setCurrentCode('');
    }
  }, [t]);

  useEffect(() => {
    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = 30 - (now % 30);
      setTimeLeft(remaining);
      generateCode(genSecret);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [genSecret, generateCode]);

  const handleValidate = useCallback(async () => {
    if (!valSecret || !valToken) return;
    try {
      const { default: OTPAuth } = await import('otpauth');
      const totp = new OTPAuth.TOTP({
        secret: OTPAuth.Secret.fromBase32(valSecret.replace(/\s/g, '').toUpperCase()),
        algorithm: 'SHA1',
        digits: 6,
        period: 30,
      });
      const delta = totp.validate({ token: valToken.replace(/\s/g, ''), window: 1 });
      setValResult(delta !== null);
    } catch {
      setValResult(false);
    }
  }, [valSecret, valToken]);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const progress = (timeLeft / 30) * 100;

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('otpCodeGeneratorAndValidator.title')}
      </Typography>

      <Paper elevation={2} sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} centered>
          <Tab label={t('otpCodeGeneratorAndValidator.generate')} />
          <Tab label={t('otpCodeGeneratorAndValidator.validate')} />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Stack spacing={2}>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <TextField
              fullWidth
              label={t('otpCodeGeneratorAndValidator.secret')}
              value={genSecret}
              onChange={e => setGenSecret(e.target.value)}
              size="small"
              slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
              error={!!genError}
              helperText={genError}
            />
          </Paper>

          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {t('otpCodeGeneratorAndValidator.currentCode')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="h2" sx={{ fontFamily: 'monospace', letterSpacing: 8, fontWeight: 700 }}>
                {currentCode || '------'}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<ContentCopyIcon />}
                onClick={() => handleCopy(currentCode)}
                disabled={!currentCode}
              >
                {t('common.copy')}
              </Button>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ minWidth: 80 }}>
                {t('otpCodeGeneratorAndValidator.expiresIn', { seconds: timeLeft })}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{ flex: 1, height: 8, borderRadius: 4 }}
                color={timeLeft <= 5 ? 'error' : timeLeft <= 10 ? 'warning' : 'primary'}
              />
              <Typography variant="body2" sx={{ minWidth: 30 }}>{timeLeft}s</Typography>
            </Box>
          </Paper>
        </Stack>
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Stack spacing={2}>
              <TextField
                fullWidth
                label={t('otpCodeGeneratorAndValidator.secret')}
                value={valSecret}
                onChange={e => { setValSecret(e.target.value); setValResult(null); }}
                size="small"
                slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
              />
              <TextField
                fullWidth
                label={t('otpCodeGeneratorAndValidator.tokenLabel')}
                value={valToken}
                onChange={e => { setValToken(e.target.value); setValResult(null); }}
                size="small"
                slotProps={{ htmlInput: { style: { fontFamily: 'monospace', letterSpacing: 4 }, maxLength: 6 } }}
                placeholder="123456"
              />
              <Button variant="contained" onClick={handleValidate} disabled={!valSecret || !valToken}>
                {t('otpCodeGeneratorAndValidator.verify')}
              </Button>
            </Stack>
          </Paper>

          {valResult !== null && (
            <Alert
              severity={valResult ? 'success' : 'error'}
              icon={valResult ? <CheckCircleIcon /> : <CancelIcon />}
            >
              {valResult ? t('otpCodeGeneratorAndValidator.valid') : t('otpCodeGeneratorAndValidator.invalid')}
            </Alert>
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

export default OtpCodeGeneratorAndValidator;
