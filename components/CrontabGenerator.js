'use client';
import React, { useState, useMemo } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, Chip, Stack, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const FIELD_DEFS = [
  { label: 'Minute', placeholder: '0-59', quick: ['*', '0', '15', '30', '45', '*/5', '*/10', '*/15', '*/30'] },
  { label: 'Hour', placeholder: '0-23', quick: ['*', '0', '1', '2', '3', '6', '8', '12', '18', '23', '*/2', '*/6'] },
  { label: 'Day of Month', placeholder: '1-31', quick: ['*', '1', '15', 'L', '*/2', '*/7'] },
  { label: 'Month', placeholder: '1-12', quick: ['*', '1', '3', '6', '9', '12', '*/3', '*/6'] },
  { label: 'Day of Week', placeholder: '0-7', quick: ['*', '0', '1', '2', '3', '4', '5', '6', '1-5', '6,0'] },
];

const PRESETS = [
  { label: '@hourly', value: '0 * * * *', desc: 'Every hour' },
  { label: '@daily', value: '0 0 * * *', desc: 'Every day at midnight' },
  { label: '@weekly', value: '0 0 * * 0', desc: 'Every Sunday at midnight' },
  { label: '@monthly', value: '0 0 1 * *', desc: 'First day of every month' },
  { label: '@yearly', value: '0 0 1 1 *', desc: 'Every Jan 1st' },
];

function describeCron(fields) {
  const [min, hour, dom, month, dow] = fields;
  const parts = [];

  // Simple human readable description
  if (min === '*' && hour === '*' && dom === '*' && month === '*' && dow === '*') {
    return 'Every minute';
  }

  // minute
  const minuteDesc = min === '*' ? 'every minute'
    : min.startsWith('*/') ? `every ${min.slice(2)} minutes`
    : `at minute ${min}`;

  // hour
  const hourDesc = hour === '*' ? 'every hour'
    : hour.startsWith('*/') ? `every ${hour.slice(2)} hours`
    : `hour ${hour}`;

  // day of month
  const domDesc = dom === '*' ? '' : `on day ${dom} of the month`;

  // month
  const months = ['', 'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const monthDesc = month === '*' ? ''
    : month.startsWith('*/') ? `every ${month.slice(2)} months`
    : `in ${months[parseInt(month)] || month}`;

  // day of week
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dowDesc = dow === '*' ? ''
    : dow === '1-5' ? 'on weekdays'
    : dow === '6,0' || dow === '0,6' ? 'on weekends'
    : `on ${days[parseInt(dow)] || dow}`;

  if (hour !== '*' && min !== '*') {
    parts.push(`At ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`);
  } else {
    parts.push(minuteDesc.charAt(0).toUpperCase() + minuteDesc.slice(1));
    if (hour !== '*') parts.push(`of ${hourDesc}`);
  }

  if (domDesc) parts.push(domDesc);
  if (monthDesc) parts.push(monthDesc);
  if (dowDesc) parts.push(dowDesc);

  return parts.join(', ');
}

function getNextRuns(fields, count = 5) {
  const [minF, hourF, domF, monthF, dowF] = fields;
  const results = [];
  const now = new Date();
  let d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes() + 1, 0);

  const matches = (val, field) => {
    if (field === '*') return true;
    if (field === 'L') return val === new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    if (field.startsWith('*/')) {
      const step = parseInt(field.slice(2));
      return val % step === 0;
    }
    if (field.includes(',')) return field.split(',').map(Number).includes(val);
    if (field.includes('-')) {
      const [a, b] = field.split('-').map(Number);
      return val >= a && val <= b;
    }
    return parseInt(field) === val;
  };

  let iterations = 0;
  while (results.length < count && iterations < 100000) {
    iterations++;
    const min = d.getMinutes();
    const hour = d.getHours();
    const dom = d.getDate();
    const month = d.getMonth() + 1;
    const dow = d.getDay();

    if (
      matches(month, monthF) &&
      matches(dom, domF) &&
      matches(dow, dowF) &&
      matches(hour, hourF) &&
      matches(min, minF)
    ) {
      results.push(new Date(d));
    }
    d = new Date(d.getTime() + 60000);
  }
  return results;
}

const CrontabGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [fields, setFields] = useState(['*', '*', '*', '*', '*']);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  const setField = (i, v) => setFields(f => { const n = [...f]; n[i] = v; return n; });

  const expression = fields.join(' ');
  const description = useMemo(() => {
    try { return describeCron(fields); } catch { return ''; }
  }, [fields]);

  const nextRuns = useMemo(() => {
    try { return getNextRuns(fields); } catch { return []; }
  }, [fields]);

  const applyPreset = (val) => {
    const parts = val.split(' ');
    if (parts.length === 5) setFields(parts);
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('crontabGenerator.title')}
      </Typography>

      {/* Presets */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2 }}>
        <Typography variant="subtitle2" gutterBottom color="text.secondary">{t('crontabGenerator.presets')}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {PRESETS.map(p => (
            <Tooltip key={p.label} title={p.desc}>
              <Chip label={p.label} onClick={() => applyPreset(p.value)} variant="outlined" size="small" clickable />
            </Tooltip>
          ))}
        </Box>
      </Paper>

      {/* Field Inputs */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 3, mb: 2 }}>
        <Stack spacing={2}>
          {FIELD_DEFS.map((fd, i) => (
            <Box key={i}>
              <Typography variant="body2" fontWeight={600} gutterBottom>{fd.label}</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                {fd.quick.map(v => (
                  <Chip
                    key={v}
                    label={v}
                    size="small"
                    onClick={() => setField(i, v)}
                    color={fields[i] === v ? 'primary' : 'default'}
                    variant={fields[i] === v ? 'filled' : 'outlined'}
                    clickable
                    sx={{ fontFamily: 'monospace', fontSize: 12 }}
                  />
                ))}
              </Box>
              <TextField
                size="small"
                value={fields[i]}
                onChange={e => setField(i, e.target.value)}
                placeholder={fd.placeholder}
                sx={{ width: 160, '& input': { fontFamily: 'monospace' } }}
              />
            </Box>
          ))}
        </Stack>
      </Paper>

      {/* Result */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Typography
            component="code"
            sx={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 700, flex: 1, wordBreak: 'break-all' }}
          >
            {expression}
          </Typography>
          <Tooltip title={t('common.copy')}>
            <IconButton onClick={() => handleCopy(expression)}>
              <ContentCopyIcon />
            </IconButton>
          </Tooltip>
        </Box>

        <Divider sx={{ mb: 1.5 }} />

        <Typography variant="body2" color="text.secondary" gutterBottom>{t('crontabGenerator.humanReadable')}:</Typography>
        <Typography variant="body1" fontWeight={500} sx={{ mb: 2 }}>{description}</Typography>

        <Typography variant="body2" color="text.secondary" gutterBottom>{t('crontabGenerator.nextRuns')}:</Typography>
        <Stack spacing={0.5}>
          {nextRuns.map((d, i) => (
            <Typography key={i} variant="body2" sx={{ fontFamily: 'monospace' }}>
              {d.toLocaleString()}
            </Typography>
          ))}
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

export default CrontabGenerator;
