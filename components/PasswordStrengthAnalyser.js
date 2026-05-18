'use client';
import React, { useState, useMemo } from 'react';
import {
  Container, Box, Typography, Paper, TextField,
  Snackbar, LinearProgress, Chip, Stack, Divider
} from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function analysePassword(password) {
  if (!password) return null;

  let charsetSize = 0;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasDigit) charsetSize += 10;
  if (hasSymbol) charsetSize += 32;

  if (charsetSize === 0) charsetSize = 26;

  const entropy = password.length * Math.log2(charsetSize);

  const hashesPerSecond = 1e9;
  const combinations = Math.pow(2, entropy);
  const secondsToBreak = combinations / hashesPerSecond;

  let crackTime;
  if (secondsToBreak < 1) {
    crackTime = '< 1s';
  } else if (secondsToBreak < 60) {
    crackTime = `${Math.round(secondsToBreak)}s`;
  } else if (secondsToBreak < 3600) {
    crackTime = `${Math.round(secondsToBreak / 60)} min`;
  } else if (secondsToBreak < 86400) {
    crackTime = `${Math.round(secondsToBreak / 3600)} hr`;
  } else if (secondsToBreak < 31536000) {
    crackTime = `${Math.round(secondsToBreak / 86400)} days`;
  } else if (secondsToBreak < 3.154e9) {
    crackTime = `${Math.round(secondsToBreak / 31536000)} years`;
  } else {
    crackTime = '> 100 years';
  }

  let strength;
  let strengthColor;
  if (entropy < 28) {
    strength = 'veryWeak';
    strengthColor = '#f44336';
  } else if (entropy < 36) {
    strength = 'weak';
    strengthColor = '#ff9800';
  } else if (entropy < 60) {
    strength = 'fair';
    strengthColor = '#ffeb3b';
  } else if (entropy < 128) {
    strength = 'strong';
    strengthColor = '#4caf50';
  } else {
    strength = 'veryStrong';
    strengthColor = '#2196f3';
  }

  const strengthProgress = Math.min(100, (entropy / 128) * 100);

  const charsets = [];
  if (hasLower) charsets.push('lowercase');
  if (hasUpper) charsets.push('uppercase');
  if (hasDigit) charsets.push('digits');
  if (hasSymbol) charsets.push('symbols');

  return {
    entropy: entropy.toFixed(2),
    crackTime,
    strength,
    strengthColor,
    strengthProgress,
    charsets,
    length: password.length,
  };
}

const PasswordStrengthAnalyser = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [password, setPassword] = useState('');

  const analysis = useMemo(() => analysePassword(password), [password]);

  const strengthLabels = {
    veryWeak: t('passwordStrengthAnalyser.veryWeak'),
    weak: t('passwordStrengthAnalyser.weak'),
    fair: t('passwordStrengthAnalyser.fair'),
    strong: t('passwordStrengthAnalyser.strong'),
    veryStrong: t('passwordStrengthAnalyser.veryStrong'),
  };

  const charsetLabels = {
    lowercase: t('passwordStrengthAnalyser.lowercase'),
    uppercase: t('passwordStrengthAnalyser.uppercase'),
    digits: t('passwordStrengthAnalyser.digits'),
    symbols: t('passwordStrengthAnalyser.symbols'),
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('passwordStrengthAnalyser.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          label={t('passwordStrengthAnalyser.inputLabel')}
          fullWidth
          value={password}
          onChange={e => setPassword(e.target.value)}
          type="text"
          autoComplete="off"
          placeholder={t('passwordStrengthAnalyser.inputPlaceholder')}
          slotProps={{ htmlInput: { style: { fontFamily: 'monospace', letterSpacing: 2 } } }}
        />
      </Paper>

      {analysis && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Stack spacing={2}>
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="subtitle2">{t('passwordStrengthAnalyser.strength')}</Typography>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: analysis.strengthColor }}>
                  {strengthLabels[analysis.strength]}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={analysis.strengthProgress}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: theme.palette.divider,
                  '& .MuiLinearProgress-bar': { bgcolor: analysis.strengthColor, borderRadius: 4 },
                }}
              />
            </Box>

            <Divider />

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">{t('passwordStrengthAnalyser.entropy')}</Typography>
                <Typography variant="body1" fontWeight={600}>{analysis.entropy} bits</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">{t('passwordStrengthAnalyser.crackTime')}</Typography>
                <Typography variant="body1" fontWeight={600}>{analysis.crackTime}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">{t('passwordStrengthAnalyser.length')}</Typography>
                <Typography variant="body1" fontWeight={600}>{analysis.length}</Typography>
              </Box>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                {t('passwordStrengthAnalyser.charsets')}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
                {['lowercase', 'uppercase', 'digits', 'symbols'].map(cs => (
                  <Chip
                    key={cs}
                    label={charsetLabels[cs]}
                    size="small"
                    color={analysis.charsets.includes(cs) ? 'success' : 'default'}
                    variant={analysis.charsets.includes(cs) ? 'filled' : 'outlined'}
                  />
                ))}
              </Box>
            </Box>
          </Stack>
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

export default PasswordStrengthAnalyser;
