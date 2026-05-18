'use client';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Select, MenuItem, FormControl, InputLabel, Stack, LinearProgress, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function formatDuration(ms) {
  if (ms < 0) ms = 0;
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(' ');
}

function formatDateTime(date) {
  return date.toLocaleString();
}

function toLocalDateTimeString(date) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const EtaCalculator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const [startTime, setStartTime] = useState(toLocalDateTimeString(new Date()));
  const [completed, setCompleted] = useState('');
  const [total, setTotal] = useState('');
  const [unit, setUnit] = useState('items');
  const [now, setNow] = useState(Date.now());
  const intervalRef = useRef(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const startMs = new Date(startTime).getTime();
  const completedNum = parseFloat(completed) || 0;
  const totalNum = parseFloat(total) || 0;

  let progressPercent = 0;
  let elapsedMs = 0;
  let remainingMs = null;
  let rate = null;
  let etaDate = null;

  if (startMs && totalNum > 0) {
    elapsedMs = now - startMs;
    if (unit === '%') {
      progressPercent = Math.min(completedNum, 100);
      const remaining = 100 - completedNum;
      if (completedNum > 0 && elapsedMs > 0) {
        rate = completedNum / (elapsedMs / 1000);
        remainingMs = (remaining / rate) * 1000;
        etaDate = new Date(now + remainingMs);
      }
    } else {
      progressPercent = totalNum > 0 ? Math.min((completedNum / totalNum) * 100, 100) : 0;
      if (completedNum > 0 && elapsedMs > 0) {
        rate = completedNum / (elapsedMs / 1000);
        const remaining = totalNum - completedNum;
        remainingMs = (remaining / rate) * 1000;
        etaDate = new Date(now + remainingMs);
      }
    }
  }

  const ResultRow = ({ label, value, onCopy }) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography variant="body1" fontWeight={600} sx={{ fontFamily: 'monospace' }}>{value}</Typography>
        {onCopy && (
          <Button size="small" startIcon={<ContentCopyIcon sx={{ fontSize: 14 }} />} onClick={() => onCopy(value)} sx={{ minWidth: 0, px: 0.5 }} />
        )}
      </Box>
    </Box>
  );

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('etaCalculator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            label={t('etaCalculator.startTime')}
            type="datetime-local"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label={t('etaCalculator.completed')}
              type="number"
              value={completed}
              onChange={e => setCompleted(e.target.value)}
              fullWidth
              slotProps={{ htmlInput: { min: 0 } }}
            />
            <TextField
              label={unit === '%' ? t('etaCalculator.totalPercent') : t('etaCalculator.total')}
              type="number"
              value={total}
              onChange={e => setTotal(e.target.value)}
              fullWidth
              slotProps={{ htmlInput: { min: 0 } }}
            />
          </Box>

          <FormControl fullWidth>
            <InputLabel>{t('etaCalculator.unit')}</InputLabel>
            <Select value={unit} label={t('etaCalculator.unit')} onChange={e => setUnit(e.target.value)}>
              <MenuItem value="items">{t('etaCalculator.items')}</MenuItem>
              <MenuItem value="%">%</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {t('etaCalculator.results')}
        </Typography>

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2">{t('etaCalculator.progress')}</Typography>
            <Typography variant="body2" fontWeight={600}>{progressPercent.toFixed(1)}%</Typography>
          </Box>
          <LinearProgress variant="determinate" value={progressPercent} sx={{ height: 10, borderRadius: 5 }} />
        </Box>

        <Divider sx={{ my: 1 }} />

        <ResultRow label={t('etaCalculator.elapsed')} value={formatDuration(elapsedMs)} onCopy={handleCopy} />
        <Divider />
        <ResultRow
          label={t('etaCalculator.rate')}
          value={rate !== null ? `${rate.toFixed(4)} ${unit === '%' ? '%' : t('etaCalculator.items')}/s` : '-'}
        />
        <Divider />
        <ResultRow
          label={t('etaCalculator.remaining')}
          value={remainingMs !== null ? formatDuration(remainingMs) : '-'}
          onCopy={remainingMs !== null ? handleCopy : null}
        />
        <Divider />
        <ResultRow
          label={t('etaCalculator.eta')}
          value={etaDate ? formatDateTime(etaDate) : '-'}
          onCopy={etaDate ? handleCopy : null}
        />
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

export default EtaCalculator;
