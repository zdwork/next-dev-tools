'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Select, MenuItem, FormControl, InputLabel,
  Stack, Divider, Chip, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { parsePhoneNumber, isValidPhoneNumber } from 'libphonenumber-js';

const COUNTRIES = [
  { code: 'US', label: 'United States (+1)' },
  { code: 'GB', label: 'United Kingdom (+44)' },
  { code: 'CN', label: 'China (+86)' },
  { code: 'JP', label: 'Japan (+81)' },
  { code: 'DE', label: 'Germany (+49)' },
  { code: 'FR', label: 'France (+33)' },
  { code: 'IN', label: 'India (+91)' },
  { code: 'BR', label: 'Brazil (+55)' },
  { code: 'AU', label: 'Australia (+61)' },
  { code: 'CA', label: 'Canada (+1)' },
  { code: 'KR', label: 'South Korea (+82)' },
  { code: 'RU', label: 'Russia (+7)' },
  { code: 'IT', label: 'Italy (+39)' },
  { code: 'ES', label: 'Spain (+34)' },
  { code: 'MX', label: 'Mexico (+52)' },
  { code: 'SG', label: 'Singapore (+65)' },
  { code: 'HK', label: 'Hong Kong (+852)' },
  { code: 'TW', label: 'Taiwan (+886)' },
  { code: 'NL', label: 'Netherlands (+31)' },
  { code: 'SE', label: 'Sweden (+46)' },
  { code: 'CH', label: 'Switzerland (+41)' },
  { code: 'NO', label: 'Norway (+47)' },
  { code: 'NZ', label: 'New Zealand (+64)' },
  { code: 'ZA', label: 'South Africa (+27)' },
];

const PhoneParserAndFormatter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const [phone, setPhone] = useState('+8613800138000');
  const [country, setCountry] = useState('CN');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const parsed = useMemo(() => {
    if (!phone.trim()) return null;
    try {
      const phoneNumber = parsePhoneNumber(phone.trim(), country);
      const valid = phoneNumber ? phoneNumber.isValid() : false;
      if (!phoneNumber) return { valid: false };
      return {
        valid,
        international: phoneNumber.formatInternational?.() || '',
        national: phoneNumber.formatNational?.() || '',
        e164: phoneNumber.format?.('E.164') || '',
        countryCode: phoneNumber.countryCallingCode ? `+${phoneNumber.countryCallingCode}` : '',
        country: phoneNumber.country || '',
        type: phoneNumber.getType?.() || 'UNKNOWN',
      };
    } catch {
      return { valid: false, error: true };
    }
  }, [phone, country]);

  const ResultRow = ({ label, value }) => (
    value ? (
      <Box sx={{ display: 'flex', alignItems: 'center', py: 1.25 }}>
        <Typography variant="body2" color="text.secondary" sx={{ width: 160, flexShrink: 0 }}>{label}</Typography>
        <Typography variant="body1" sx={{ fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' }}>{value}</Typography>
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
        {t('phoneParserAndFormatter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            label={t('phoneParserAndFormatter.phoneLabel')}
            value={phone}
            onChange={e => setPhone(e.target.value)}
            fullWidth
            placeholder="+8613800138000"
            helperText={t('phoneParserAndFormatter.phoneHint')}
          />
          <FormControl fullWidth>
            <InputLabel>{t('phoneParserAndFormatter.country')}</InputLabel>
            <Select value={country} label={t('phoneParserAndFormatter.country')} onChange={e => setCountry(e.target.value)}>
              {COUNTRIES.map(c => (
                <MenuItem key={c.code} value={c.code}>{c.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {parsed && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant="subtitle1" fontWeight={600}>{t('phoneParserAndFormatter.results')}</Typography>
            <Chip
              label={parsed.valid ? t('phoneParserAndFormatter.valid') : t('phoneParserAndFormatter.invalid')}
              color={parsed.valid ? 'success' : 'error'}
              size="small"
            />
          </Box>

          {parsed.error && (
            <Alert severity="error" sx={{ mb: 2 }}>{t('phoneParserAndFormatter.parseError')}</Alert>
          )}

          {parsed.valid && (
            <Stack divider={<Divider />}>
              <ResultRow label={t('phoneParserAndFormatter.international')} value={parsed.international} />
              <ResultRow label={t('phoneParserAndFormatter.national')} value={parsed.national} />
              <ResultRow label={t('phoneParserAndFormatter.e164')} value={parsed.e164} />
              <ResultRow label={t('phoneParserAndFormatter.countryCode')} value={parsed.countryCode} />
              <ResultRow label={t('phoneParserAndFormatter.countryIso')} value={parsed.country} />
              <ResultRow label={t('phoneParserAndFormatter.type')} value={parsed.type} />
            </Stack>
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

export default PhoneParserAndFormatter;
