'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Divider, Stack, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function getRelativeTime(date) {
  const diff = Date.now() - date.getTime();
  const abs = Math.abs(diff);
  const future = diff < 0;
  const units = [
    { label: 'year', ms: 365.25 * 24 * 3600 * 1000 },
    { label: 'month', ms: 30.44 * 24 * 3600 * 1000 },
    { label: 'week', ms: 7 * 24 * 3600 * 1000 },
    { label: 'day', ms: 24 * 3600 * 1000 },
    { label: 'hour', ms: 3600 * 1000 },
    { label: 'minute', ms: 60 * 1000 },
    { label: 'second', ms: 1000 },
  ];
  for (const u of units) {
    const n = Math.floor(abs / u.ms);
    if (n >= 1) {
      const base = `${n} ${u.label}${n > 1 ? 's' : ''}`;
      return future ? `in ${base}` : `${base} ago`;
    }
  }
  return 'just now';
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  return Math.floor(diff / (24 * 3600 * 1000));
}

function getWeekOfYear(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseInput(input) {
  const trimmed = input.trim();
  if (!trimmed || trimmed.toLowerCase() === 'now') return new Date();

  // Unix timestamp (pure number)
  if (/^-?\d+$/.test(trimmed)) {
    const num = parseInt(trimmed, 10);
    // Heuristic: if > 1e10 treat as ms, else seconds
    return new Date(Math.abs(num) > 1e10 ? num : num * 1000);
  }

  // ISO or natural date string
  const d = new Date(trimmed);
  if (!isNaN(d.getTime())) return d;

  return null;
}

function pad(n, len = 2) {
  return String(n).padStart(len, '0');
}

function formatLocalDateTime(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

const DateTimeConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('now');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(() => {
    const val = input.trim().toLowerCase() === 'now' ? 'now' : input.trim();
    if (!val) return null;
    const date = parseInput(val === 'now' ? 'now' : input.trim());
    if (!date) return { error: true };

    const tsSeconds = Math.floor(date.getTime() / 1000);
    const tsMs = date.getTime();

    return {
      error: false,
      iso8601: date.toISOString(),
      utc: date.toUTCString(),
      local: formatLocalDateTime(date),
      unixSeconds: tsSeconds,
      unixMs: tsMs,
      relative: getRelativeTime(date),
      dayOfWeek: DAY_NAMES[date.getDay()],
      dayOfYear: getDayOfYear(date),
      weekOfYear: getWeekOfYear(date),
      isLeap: isLeapYear(date.getFullYear()),
      quarter: Math.ceil((date.getMonth() + 1) / 3),
    };
  }, [input]);

  const rows = result && !result.error ? [
    { label: 'ISO 8601', value: result.iso8601 },
    { label: 'UTC', value: result.utc },
    { label: t('dateTimeConverter.localDateTime'), value: result.local },
    { label: t('dateTimeConverter.unixSeconds'), value: String(result.unixSeconds) },
    { label: t('dateTimeConverter.unixMs'), value: String(result.unixMs) },
    { label: t('dateTimeConverter.relative'), value: result.relative },
    { label: t('dateTimeConverter.dayOfWeek'), value: result.dayOfWeek },
    { label: t('dateTimeConverter.dayOfYear'), value: String(result.dayOfYear) },
    { label: t('dateTimeConverter.weekOfYear'), value: String(result.weekOfYear) },
    { label: t('dateTimeConverter.quarter'), value: `Q${result.quarter}` },
    { label: t('dateTimeConverter.leapYear'), value: result.isLeap ? t('common.yes') : t('common.no') },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('dateTimeConverter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems={isMobile ? 'stretch' : 'center'}>
          <TextField
            fullWidth
            label={t('dateTimeConverter.inputLabel')}
            placeholder={t('dateTimeConverter.inputPlaceholder')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            size="medium"
          />
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => setInput('now')}
            sx={{ whiteSpace: 'nowrap', minWidth: 100 }}
          >
            {t('dateTimeConverter.now')}
          </Button>
        </Stack>

        {result?.error && (
          <Typography color="error" variant="body2" sx={{ mt: 1 }}>
            {t('dateTimeConverter.invalidInput')}
          </Typography>
        )}
      </Paper>

      {rows.length > 0 && (
        <Paper elevation={2} sx={{ overflow: 'hidden' }}>
          {rows.map((row, idx) => (
            <Box key={row.label}>
              {idx > 0 && <Divider />}
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: isMobile ? 2 : 3,
                py: 1.5,
                flexWrap: 'wrap',
                gap: 1,
              }}>
                <Typography variant="body2" color="text.secondary" sx={{ minWidth: 180 }}>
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

export default DateTimeConverter;
