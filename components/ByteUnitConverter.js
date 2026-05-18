'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField,
  Select, MenuItem, FormControl, Snackbar, Tooltip, IconButton, Divider, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const K = 1024, M = K * K, G = M * K, T = G * K;

// All units with their byte equivalents
const UNITS = [
  { key: 'bit',      label: 'bit',          bytes: 1 / 8 },
  { key: 'byte',     label: 'Byte',         bytes: 1 },
  { key: 'KB',       label: 'KB',           bytes: 1e3 },
  { key: 'MB',       label: 'MB',           bytes: 1e6 },
  { key: 'GB',       label: 'GB',           bytes: 1e9 },
  { key: 'TB',       label: 'TB',           bytes: 1e12 },
  { key: 'Kilobit',  label: 'Kilobit',      bytes: 1e3 / 8 },
  { key: 'Megabit',  label: 'Megabit',      bytes: 1e6 / 8 },
  { key: 'Gigabit',  label: 'Gigabit',      bytes: 1e9 / 8 },
  { key: 'KiB',      label: 'KiB',          bytes: K },
  { key: 'MiB',      label: 'MiB',          bytes: M },
  { key: 'GiB',      label: 'GiB',          bytes: G },
  { key: 'TiB',      label: 'TiB',          bytes: T },
  { key: 'Kibibit',  label: 'Kibibit',      bytes: K / 8 },
  { key: 'Mebibit',  label: 'Mebibit',      bytes: M / 8 },
  { key: 'Gibibit',  label: 'Gibibit',      bytes: G / 8 },
];

const UNIT_MAP = Object.fromEntries(UNITS.map(u => [u.key, u]));

function toBytes(val, unitKey) {
  const v = parseFloat(val);
  if (isNaN(v) || !isFinite(v)) return null;
  const u = UNIT_MAP[unitKey];
  return u ? v * u.bytes : null;
}

function fromBytes(bytes, unitKey) {
  if (bytes === null) return null;
  const u = UNIT_MAP[unitKey];
  return u ? bytes / u.bytes : null;
}

function formatNum(n) {
  if (n === null || n === undefined || !isFinite(n) || isNaN(n)) return '';
  if (Math.abs(n) >= 1) {
    const rounded = Math.round(n * 1e8) / 1e8;
    if (Number.isInteger(rounded)) return rounded.toString();
    return rounded.toFixed(8).replace(/\.?0+$/, '');
  }
  return parseFloat(n.toPrecision(8)).toString();
}

// SI table rows (base 1000)
const SI_ROWS = [
  { label: 'Byte',      key: 'byte',    bytes: 1 },
  { label: 'KB',        key: 'KB',      bytes: 1e3 },
  { label: 'MB',        key: 'MB',      bytes: 1e6 },
  { label: 'GB',        key: 'GB',      bytes: 1e9 },
  { label: 'TB',        key: 'TB',      bytes: 1e12 },
  { label: 'bit',       key: 'bit',     bytes: 1 / 8 },
  { label: 'Kilobit',   key: 'Kilobit', bytes: 1e3 / 8 },
  { label: 'Megabit',   key: 'Megabit', bytes: 1e6 / 8 },
  { label: 'Gigabit',   key: 'Gigabit', bytes: 1e9 / 8 },
];

// Binary/IEC table rows (base 1024)
const BIN_ROWS = [
  { label: 'Byte',      key: 'byte',     bytes: 1 },
  { label: 'KiB',       key: 'KiB',      bytes: K },
  { label: 'MiB',       key: 'MiB',      bytes: M },
  { label: 'GiB',       key: 'GiB',      bytes: G },
  { label: 'TiB',       key: 'TiB',      bytes: T },
  { label: 'bit',       key: 'bit',      bytes: 1 / 8 },
  { label: 'Kibibit',   key: 'Kibibit',  bytes: K / 8 },
  { label: 'Mebibit',   key: 'Mebibit',  bytes: M / 8 },
  { label: 'Gibibit',   key: 'Gibibit',  bytes: G / 8 },
];

const TableRow = ({ label, value, isSrc, onCopy, t }) => {
  const display = formatNum(value);
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        py: 0.8,
        px: 1,
        borderRadius: 1,
        bgcolor: isSrc ? 'action.selected' : 'transparent',
        transition: 'background 0.15s',
      }}
    >
      <Typography
        variant="body2"
        sx={{ minWidth: 88, color: 'text.secondary', flexShrink: 0, fontSize: '0.8rem' }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          flex: 1,
          fontFamily: 'monospace',
          fontWeight: isSrc ? 700 : 400,
          color: isSrc ? 'primary.main' : 'text.primary',
          wordBreak: 'break-all',
        }}
      >
        {display || '—'}
      </Typography>
      {display && (
        <Tooltip title={t('common.copy')}>
          <IconButton size="small" onClick={() => onCopy(display)} sx={{ opacity: 0.5, '&:hover': { opacity: 1 } }}>
            <ContentCopyIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

const ByteUnitConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [inputVal, setInputVal] = useState('1');
  const [fromUnit, setFromUnit] = useState('GB');
  const [toUnit, setToUnit] = useState('GiB');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const bytes = toBytes(inputVal, fromUnit);
  const resultVal = fromBytes(bytes, toUnit);
  const resultDisplay = formatNum(resultVal);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '820px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('byteUnitConverter.title')}
      </Typography>

      {/* Quick Converter Card */}
      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        {/* From row */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <TextField
            label={t('byteUnitConverter.inputLabel')}
            size="small"
            type="number"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            sx={{ flex: 1 }}
            slotProps={{ htmlInput: { min: 0 } }}
            autoFocus
          />
          <FormControl size="small" sx={{ minWidth: isMobile ? 100 : 130 }}>
            <Select value={fromUnit} onChange={e => setFromUnit(e.target.value)}>
              {UNITS.map(u => (
                <MenuItem key={u.key} value={u.key}>{u.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Swap button */}
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
          <Tooltip title={t('byteUnitConverter.swap')}>
            <IconButton onClick={handleSwap} size="small" color="primary">
              <SwapVertIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {/* To row */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <TextField
            label={t('byteUnitConverter.result')}
            size="small"
            value={resultDisplay}
            slotProps={{
              input: {
                readOnly: true,
                endAdornment: resultDisplay ? (
                  <Tooltip title={t('common.copy')}>
                    <IconButton size="small" edge="end" onClick={() => handleCopy(resultDisplay)}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                ) : null,
              },
            }}
            sx={{
              flex: 1,
              '& input': { fontFamily: 'monospace', fontWeight: 600, fontSize: '1rem' },
            }}
          />
          <FormControl size="small" sx={{ minWidth: isMobile ? 100 : 130 }}>
            <Select value={toUnit} onChange={e => setToUnit(e.target.value)}>
              {UNITS.map(u => (
                <MenuItem key={u.key} value={u.key}>{u.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Equation hint */}
        {resultDisplay && (
          <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'center' }}>
            <Chip
              label={`${inputVal} ${fromUnit} = ${resultDisplay} ${toUnit}`}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}
            />
          </Box>
        )}
      </Paper>

      {/* Full reference table */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
        {/* SI section */}
        <Paper elevation={1} sx={{ overflow: 'hidden', flex: 1 }}>
          <Box sx={{ px: 2, py: 1, bgcolor: 'primary.main' }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#fff' }}>
              {t('byteUnitConverter.siTitle')}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)' }}>1 KB = 1,000 B</Typography>
          </Box>
          <Divider />
          <Box sx={{ px: 1, py: 0.5 }}>
            {SI_ROWS.map(row => {
              const rowVal = bytes !== null ? bytes / row.bytes : null;
              return (
                <TableRow
                  key={row.key}
                  label={row.label}
                  value={rowVal}
                  isSrc={row.key === fromUnit}
                  onCopy={handleCopy}
                  t={t}
                />
              );
            })}
          </Box>
        </Paper>

        {/* Binary/IEC section */}
        <Paper elevation={1} sx={{ overflow: 'hidden', flex: 1 }}>
          <Box sx={{ px: 2, py: 1, bgcolor: 'secondary.main' }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#fff' }}>
              {t('byteUnitConverter.binaryTitle')}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)' }}>1 KiB = 1,024 B</Typography>
          </Box>
          <Divider />
          <Box sx={{ px: 1, py: 0.5 }}>
            {BIN_ROWS.map(row => {
              const rowVal = bytes !== null ? bytes / row.bytes : null;
              return (
                <TableRow
                  key={row.key}
                  label={row.label}
                  value={rowVal}
                  isSrc={row.key === fromUnit}
                  onCopy={handleCopy}
                  t={t}
                />
              );
            })}
          </Box>
        </Paper>
      </Box>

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

export default ByteUnitConverter;
