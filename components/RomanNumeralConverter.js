'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Stack, ToggleButton, ToggleButtonGroup, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const ROMAN_MAP = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
  [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

function toRoman(num) {
  if (num < 1 || num > 3999) return null;
  let result = '';
  for (const [value, numeral] of ROMAN_MAP) {
    while (num >= value) {
      result += numeral;
      num -= value;
    }
  }
  return result;
}

function fromRoman(str) {
  const upper = str.toUpperCase().trim();
  if (!upper) return null;
  const romanValues = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let result = 0;
  for (let i = 0; i < upper.length; i++) {
    const curr = romanValues[upper[i]];
    const next = romanValues[upper[i + 1]];
    if (curr === undefined) return null;
    if (next && curr < next) {
      result -= curr;
    } else {
      result += curr;
    }
  }
  if (result < 1 || result > 3999) return null;
  // Validate by re-encoding
  if (toRoman(result) !== upper) return null;
  return result;
}

const RomanNumeralConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [mode, setMode] = useState('toRoman'); // 'toRoman' | 'fromRoman'
  const [input, setInput] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(() => {
    if (!input.trim()) return null;
    if (mode === 'toRoman') {
      const num = parseInt(input.trim(), 10);
      if (isNaN(num)) return { error: true };
      const roman = toRoman(num);
      if (!roman) return { error: true, rangeError: true };
      return { value: roman };
    } else {
      const num = fromRoman(input.trim());
      if (num === null) return { error: true };
      return { value: String(num) };
    }
  }, [input, mode]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('romanNumeralConverter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <ToggleButtonGroup
            value={mode}
            exclusive
            onChange={(_, val) => { if (val) { setMode(val); setInput(''); } }}
            size="small"
          >
            <ToggleButton value="toRoman">
              {t('romanNumeralConverter.arabicToRoman')}
            </ToggleButton>
            <ToggleButton value="fromRoman">
              {t('romanNumeralConverter.romanToArabic')}
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Stack spacing={2}>
          <TextField
            fullWidth
            label={mode === 'toRoman' ? t('romanNumeralConverter.arabicInput') : t('romanNumeralConverter.romanInput')}
            placeholder={mode === 'toRoman' ? '1 - 3999' : 'e.g. XIV'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            size="medium"
          />

          {result?.error && (
            <Alert severity="error">
              {result.rangeError
                ? t('romanNumeralConverter.rangeError')
                : t('romanNumeralConverter.invalidInput')}
            </Alert>
          )}

          {result && !result.error && (
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'action.hover',
              borderRadius: 1,
              px: 2,
              py: 1.5,
            }}>
              <Typography variant="h5" sx={{ fontFamily: 'monospace', letterSpacing: 2 }}>
                {result.value}
              </Typography>
              <Tooltip title={t('common.copy')}>
                <IconButton onClick={() => handleCopy(result.value)}>
                  <ContentCopyIcon />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Stack>

        {/* Quick reference table */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            {t('romanNumeralConverter.reference')}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {ROMAN_MAP.map(([val, sym]) => (
              <Box key={sym} sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                px: 1.5,
                py: 0.5,
                textAlign: 'center',
                minWidth: 56,
              }}>
                <Typography variant="body2" color="text.secondary">{val}</Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{sym}</Typography>
              </Box>
            ))}
          </Box>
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

export default RomanNumeralConverter;
