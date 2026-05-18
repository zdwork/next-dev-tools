'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Divider, Stack,
  FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const BASES = [
  { base: 2, label: 'Binary (2)' },
  { base: 8, label: 'Octal (8)' },
  { base: 10, label: 'Decimal (10)' },
  { base: 16, label: 'Hexadecimal (16)' },
  { base: 32, label: 'Base 32' },
  { base: 36, label: 'Base 36' },
];

const IntegerBaseConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('255');
  const [fromBase, setFromBase] = useState(10);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const conversions = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return null;

    const isNegative = trimmed.startsWith('-');
    const absStr = isNegative ? trimmed.slice(1) : trimmed;

    if (!absStr) return null;

    const validChars = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, fromBase);
    if (!absStr.toLowerCase().split('').every(c => validChars.includes(c))) {
      return { error: true };
    }

    const decimal = parseInt(absStr, fromBase);
    if (isNaN(decimal)) return { error: true };

    const sign = isNegative ? '-' : '';
    return BASES.map(({ base, label }) => ({
      base,
      label,
      value: sign + decimal.toString(base).toUpperCase(),
    }));
  }, [input, fromBase]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('integerBaseConverter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems={isMobile ? 'stretch' : 'flex-end'}>
          <TextField
            fullWidth
            label={t('integerBaseConverter.inputLabel')}
            placeholder={t('integerBaseConverter.inputPlaceholder')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            size="medium"
          />
          <FormControl sx={{ minWidth: isMobile ? '100%' : 200 }} size="medium">
            <InputLabel>{t('integerBaseConverter.fromBase')}</InputLabel>
            <Select
              value={fromBase}
              label={t('integerBaseConverter.fromBase')}
              onChange={(e) => setFromBase(e.target.value)}
            >
              {Array.from({ length: 35 }, (_, i) => i + 2).map(b => (
                <MenuItem key={b} value={b}>{b}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        {conversions?.error && (
          <Typography color="error" variant="body2" sx={{ mt: 1 }}>
            {t('integerBaseConverter.invalidInput')}
          </Typography>
        )}
      </Paper>

      {Array.isArray(conversions) && (
        <Paper elevation={2} sx={{ overflow: 'hidden' }}>
          {conversions.map((row, idx) => (
            <Box key={row.base}>
              {idx > 0 && <Divider />}
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: isMobile ? 2 : 3,
                py: 1.5,
                gap: 1,
              }}>
                <Typography variant="body2" color="text.secondary" sx={{ minWidth: 160 }}>
                  {row.label}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, justifyContent: 'flex-end' }}>
                  <Typography
                    variant="body2"
                    sx={{ fontFamily: 'monospace', wordBreak: 'break-all', textAlign: 'right' }}
                  >
                    {row.value}
                  </Typography>
                  <Tooltip title={t('common.copy')}>
                    <IconButton size="small" onClick={() => handleCopy(row.value)}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Box>
          ))}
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

export default IntegerBaseConverter;
