'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Stack, Divider, Chip, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { isValidIBAN, extractIBAN } from 'ibantools';

function formatIBAN(iban) {
  const clean = iban.replace(/\s/g, '').toUpperCase();
  return clean.match(/.{1,4}/g)?.join(' ') || clean;
}

const IbanValidatorAndParser = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [iban, setIban] = useState('GB29NWBK60161331926819');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const parsed = useMemo(() => {
    const raw = iban.replace(/\s/g, '').toUpperCase();
    if (!raw) return null;
    try {
      const valid = isValidIBAN(raw);
      const extracted = extractIBAN(raw);
      return {
        valid,
        raw,
        formatted: formatIBAN(raw),
        countryCode: extracted?.countryCode || raw.slice(0, 2),
        checkDigits: raw.slice(2, 4),
        bban: raw.slice(4),
        bankCode: extracted?.bankCode || '',
        accountNumber: extracted?.accountNumber || '',
      };
    } catch {
      return { valid: false, error: true, raw };
    }
  }, [iban]);

  const ResultRow = ({ label, value, mono = true }) => (
    value ? (
      <Box sx={{ display: 'flex', alignItems: 'center', py: 1.25 }}>
        <Typography variant="body2" color="text.secondary" sx={{ width: isMobile ? 120 : 160, flexShrink: 0 }}>{label}</Typography>
        <Typography
          variant="body1"
          sx={{ fontFamily: mono ? 'monospace' : 'inherit', flex: 1, wordBreak: 'break-all', fontWeight: 500 }}
        >
          {value}
        </Typography>
        <Tooltip title={t('common.copy')}>
          <IconButton size="small" onClick={() => handleCopy(value)}>
            <ContentCopyIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      </Box>
    ) : null
  );

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('ibanValidatorAndParser.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          label={t('ibanValidatorAndParser.ibanLabel')}
          value={iban}
          onChange={e => setIban(e.target.value)}
          fullWidth
          placeholder="GB29NWBK60161331926819"
          helperText={t('ibanValidatorAndParser.ibanHint')}
          InputProps={{ sx: { fontFamily: 'monospace', letterSpacing: 1 } }}
        />
      </Paper>

      {parsed && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant="subtitle1" fontWeight={600}>{t('ibanValidatorAndParser.results')}</Typography>
            <Chip
              label={parsed.valid ? t('ibanValidatorAndParser.valid') : t('ibanValidatorAndParser.invalid')}
              color={parsed.valid ? 'success' : 'error'}
              size="small"
              variant="filled"
            />
          </Box>

          {parsed.error && (
            <Alert severity="error" sx={{ mb: 2 }}>{t('ibanValidatorAndParser.parseError')}</Alert>
          )}

          <Stack divider={<Divider />}>
            <ResultRow
              label={t('ibanValidatorAndParser.formatted')}
              value={parsed.formatted}
            />
            <ResultRow
              label={t('ibanValidatorAndParser.countryCode')}
              value={parsed.countryCode}
            />
            <ResultRow
              label={t('ibanValidatorAndParser.checkDigits')}
              value={parsed.checkDigits}
            />
            <ResultRow
              label={t('ibanValidatorAndParser.bban')}
              value={parsed.bban}
            />
            {parsed.bankCode && (
              <ResultRow
                label={t('ibanValidatorAndParser.bankCode')}
                value={parsed.bankCode}
              />
            )}
            {parsed.accountNumber && (
              <ResultRow
                label={t('ibanValidatorAndParser.accountNumber')}
                value={parsed.accountNumber}
              />
            )}
          </Stack>

          {parsed.valid && (
            <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                  {t('ibanValidatorAndParser.raw')}
                </Typography>
                <Typography sx={{ fontFamily: 'monospace', letterSpacing: 0.5, wordBreak: 'break-all' }}>
                  {parsed.raw}
                </Typography>
                <Tooltip title={t('common.copy')}>
                  <IconButton size="small" onClick={() => handleCopy(parsed.raw)}>
                    <ContentCopyIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          )}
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

export default IbanValidatorAndParser;
