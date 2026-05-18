'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Select, MenuItem, FormControl, InputLabel, Stack, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const UNITS = [
  { key: 'celsius', label: '°C', name: 'Celsius' },
  { key: 'fahrenheit', label: '°F', name: 'Fahrenheit' },
  { key: 'kelvin', label: 'K', name: 'Kelvin' },
  { key: 'rankine', label: '°R', name: 'Rankine' },
];

function toCelsius(value, from) {
  const v = parseFloat(value);
  switch (from) {
    case 'celsius': return v;
    case 'fahrenheit': return (v - 32) * 5 / 9;
    case 'kelvin': return v - 273.15;
    case 'rankine': return (v - 491.67) * 5 / 9;
    default: return v;
  }
}

function fromCelsius(celsius, to) {
  switch (to) {
    case 'celsius': return celsius;
    case 'fahrenheit': return celsius * 9 / 5 + 32;
    case 'kelvin': return celsius + 273.15;
    case 'rankine': return (celsius + 273.15) * 9 / 5;
    default: return celsius;
  }
}

function fmt(n) {
  if (isNaN(n) || !isFinite(n)) return '';
  return parseFloat(n.toFixed(6)).toString();
}

const TemperatureConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('celsius');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const celsius = value !== '' ? toCelsius(value, unit) : null;

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('temperatureConverter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems={isMobile ? 'stretch' : 'flex-start'}>
          <TextField
            label={t('temperatureConverter.value')}
            type="number"
            value={value}
            onChange={e => setValue(e.target.value)}
            fullWidth
            autoFocus
          />
          <FormControl sx={{ minWidth: 160 }}>
            <InputLabel>{t('temperatureConverter.unit')}</InputLabel>
            <Select value={unit} label={t('temperatureConverter.unit')} onChange={e => setUnit(e.target.value)}>
              {UNITS.map(u => (
                <MenuItem key={u.key} value={u.key}>{u.label} — {u.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {t('temperatureConverter.results')}
        </Typography>
        <Stack divider={<Divider />}>
          {UNITS.map((u) => {
            const converted = celsius !== null ? fromCelsius(celsius, u.key) : null;
            const display = converted !== null ? fmt(converted) : '—';
            const isSource = u.key === unit;
            return (
              <Box
                key={u.key}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  py: 1.5,
                  px: 1,
                  bgcolor: isSource ? 'action.selected' : 'transparent',
                  borderRadius: 1,
                }}
              >
                <Box sx={{ width: 80 }}>
                  <Typography variant="body2" color="text.secondary">{u.name}</Typography>
                  <Typography variant="caption" color="text.disabled">{u.label}</Typography>
                </Box>
                <Typography variant="h6" sx={{ flex: 1, fontFamily: 'monospace', fontWeight: isSource ? 700 : 400 }}>
                  {display} {u.label}
                </Typography>
                {converted !== null && (
                  <Tooltip title={t('common.copy')}>
                    <IconButton size="small" onClick={() => handleCopy(`${display} ${u.label}`)}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            );
          })}
        </Stack>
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

export default TemperatureConverter;
