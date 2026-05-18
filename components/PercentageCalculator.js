'use client';
import React, { useState } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Tooltip, IconButton, Stack, Divider, Grid
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function fmt(n) {
  if (n === null || isNaN(n) || !isFinite(n)) return '';
  return parseFloat(n.toFixed(10)).toString();
}

const ResultDisplay = ({ label, value, onCopy }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
    <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>{label}</Typography>
    <Typography variant="body1" fontWeight={700} sx={{ fontFamily: 'monospace', color: 'primary.main' }}>
      {value !== '' ? value : '—'}
    </Typography>
    {value !== '' && onCopy && (
      <Tooltip title="Copy">
        <IconButton size="small" onClick={() => onCopy(value)}>
          <ContentCopyIcon sx={{ fontSize: 14 }} />
        </IconButton>
      </Tooltip>
    )}
  </Box>
);

const PercentageCalculator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const [p1X, setP1X] = useState('');
  const [p1Y, setP1Y] = useState('');

  const [p2X, setP2X] = useState('');
  const [p2Y, setP2Y] = useState('');

  const [p3X, setP3X] = useState('');
  const [p3Y, setP3Y] = useState('');

  const [p4X, setP4X] = useState('');
  const [p4Y, setP4Y] = useState('');

  const handleCopy = (text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  const r1 = p1X !== '' && p1Y !== '' ? fmt((parseFloat(p1X) / 100) * parseFloat(p1Y)) : '';
  const r2 = p2X !== '' && p2Y !== '' ? fmt((parseFloat(p2X) / parseFloat(p2Y)) * 100) + '%' : '';
  const r3 = p3X !== '' && p3Y !== '' ? (() => {
    const diff = parseFloat(p3Y) - parseFloat(p3X);
    const pct = (diff / parseFloat(p3X)) * 100;
    return fmt(pct) + '%' + (pct >= 0 ? ` (${t('percentageCalculator.increase')})` : ` (${t('percentageCalculator.decrease')})`);
  })() : '';
  const r4inc = p4X !== '' && p4Y !== '' ? fmt(parseFloat(p4X) * (1 + parseFloat(p4Y) / 100)) : '';
  const r4dec = p4X !== '' && p4Y !== '' ? fmt(parseFloat(p4X) * (1 - parseFloat(p4Y) / 100)) : '';

  const sx = { p: isMobile ? 2 : 3, mb: 3 };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('percentageCalculator.title')}
      </Typography>

      <Paper elevation={2} sx={sx}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {t('percentageCalculator.section1Title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {t('percentageCalculator.section1Desc')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField label="X (%)" type="number" size="small" value={p1X} onChange={e => setP1X(e.target.value)} sx={{ width: 120 }} />
          <Typography>% of</Typography>
          <TextField label="Y" type="number" size="small" value={p1Y} onChange={e => setP1Y(e.target.value)} sx={{ width: 120 }} />
          <Typography>= ?</Typography>
        </Box>
        <ResultDisplay
          label={`${p1X || 'X'}% of ${p1Y || 'Y'} =`}
          value={r1}
          onCopy={handleCopy}
        />
      </Paper>

      <Paper elevation={2} sx={sx}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {t('percentageCalculator.section2Title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {t('percentageCalculator.section2Desc')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField label="X" type="number" size="small" value={p2X} onChange={e => setP2X(e.target.value)} sx={{ width: 120 }} />
          <Typography>{t('percentageCalculator.isWhatPctOf')}</Typography>
          <TextField label="Y" type="number" size="small" value={p2Y} onChange={e => setP2Y(e.target.value)} sx={{ width: 120 }} />
          <Typography>?</Typography>
        </Box>
        <ResultDisplay
          label={`${p2X || 'X'} / ${p2Y || 'Y'} =`}
          value={r2}
          onCopy={handleCopy}
        />
      </Paper>

      <Paper elevation={2} sx={sx}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {t('percentageCalculator.section3Title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {t('percentageCalculator.section3Desc')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField label={t('percentageCalculator.from')} type="number" size="small" value={p3X} onChange={e => setP3X(e.target.value)} sx={{ width: 120 }} />
          <Typography>{t('percentageCalculator.to')}</Typography>
          <TextField label={t('percentageCalculator.to')} type="number" size="small" value={p3Y} onChange={e => setP3Y(e.target.value)} sx={{ width: 120 }} />
          <Typography>?</Typography>
        </Box>
        <ResultDisplay
          label={`${p3X || 'X'} → ${p3Y || 'Y'} =`}
          value={r3}
          onCopy={handleCopy}
        />
      </Paper>

      <Paper elevation={2} sx={sx}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {t('percentageCalculator.section4Title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {t('percentageCalculator.section4Desc')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField label="X" type="number" size="small" value={p4X} onChange={e => setP4X(e.target.value)} sx={{ width: 120 }} />
          <Typography>{t('percentageCalculator.by')}</Typography>
          <TextField label="Y (%)" type="number" size="small" value={p4Y} onChange={e => setP4Y(e.target.value)} sx={{ width: 120 }} />
        </Box>
        <ResultDisplay
          label={`${p4X || 'X'} + ${p4Y || 'Y'}% =`}
          value={r4inc}
          onCopy={handleCopy}
        />
        <ResultDisplay
          label={`${p4X || 'X'} - ${p4Y || 'Y'}% =`}
          value={r4dec}
          onCopy={handleCopy}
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

export default PercentageCalculator;
