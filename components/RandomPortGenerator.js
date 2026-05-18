'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, FormControl, InputLabel, Select, MenuItem,
  FormControlLabel, Checkbox, Chip, Stack, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const RESERVED_PORTS = new Set([
  21, 22, 23, 25, 53, 80, 110, 143, 443, 465, 587, 993, 995,
  3306, 3389, 5432, 5900, 6379, 8080, 8443, 27017,
]);

function generatePorts(count, min, max, excludeReserved) {
  const results = [];
  const attempts = count * 100;
  let i = 0;
  while (results.length < count && i < attempts) {
    i++;
    const port = Math.floor(Math.random() * (max - min + 1)) + min;
    if (excludeReserved && RESERVED_PORTS.has(port)) continue;
    if (results.includes(port)) continue;
    results.push(port);
  }
  return results;
}

const RANGE_PRESETS = [
  { label: 'Common (1024–65535)', min: 1024, max: 65535 },
  { label: 'Registered (1024–49151)', min: 1024, max: 49151 },
  { label: 'Dynamic (49152–65535)', min: 49152, max: 65535 },
  { label: 'Custom', min: null, max: null },
];

const RandomPortGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [count, setCount] = useState(5);
  const [rangePreset, setRangePreset] = useState(0);
  const [customMin, setCustomMin] = useState(1024);
  const [customMax, setCustomMax] = useState(65535);
  const [excludeReserved, setExcludeReserved] = useState(true);
  const [ports, setPorts] = useState([]);
  const [error, setError] = useState('');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleGenerate = useCallback(() => {
    setError('');
    const preset = RANGE_PRESETS[rangePreset];
    const min = preset.min !== null ? preset.min : Number(customMin);
    const max = preset.max !== null ? preset.max : Number(customMax);

    if (isNaN(min) || isNaN(max) || min < 1 || max > 65535 || min >= max) {
      setError(t('randomPortGenerator.invalidRange'));
      return;
    }

    const n = Math.max(1, Math.min(20, Number(count) || 1));
    const result = generatePorts(n, min, max, excludeReserved);
    if (result.length < n) {
      setError(t('randomPortGenerator.notEnough'));
    }
    setPorts(result);
  }, [count, rangePreset, customMin, customMax, excludeReserved, t]);

  const isCustom = rangePreset === RANGE_PRESETS.length - 1;

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('randomPortGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2.5}>
          <TextField
            label={t('randomPortGenerator.count')}
            type="number"
            value={count}
            onChange={e => setCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
            slotProps={{ htmlInput: { min: 1, max: 20 } }}
            size="small"
            fullWidth
          />

          <FormControl size="small" fullWidth>
            <InputLabel>{t('randomPortGenerator.range')}</InputLabel>
            <Select value={rangePreset} label={t('randomPortGenerator.range')} onChange={e => setRangePreset(e.target.value)}>
              {RANGE_PRESETS.map((p, i) => (
                <MenuItem key={i} value={i}>{p.label}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {isCustom && (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label={t('randomPortGenerator.minPort')}
                type="number"
                value={customMin}
                onChange={e => setCustomMin(e.target.value)}
                size="small"
                fullWidth
              />
              <TextField
                label={t('randomPortGenerator.maxPort')}
                type="number"
                value={customMax}
                onChange={e => setCustomMax(e.target.value)}
                size="small"
                fullWidth
              />
            </Box>
          )}

          <FormControlLabel
            control={<Checkbox checked={excludeReserved} onChange={e => setExcludeReserved(e.target.checked)} />}
            label={t('randomPortGenerator.excludeReserved')}
          />

          {error && <Alert severity="warning">{error}</Alert>}

          <Button variant="contained" startIcon={<RefreshIcon />} onClick={handleGenerate} size="large">
            {t('randomPortGenerator.generate')}
          </Button>
        </Stack>
      </Paper>

      {ports.length > 0 && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              {t('randomPortGenerator.result')}
            </Typography>
            <Button
              size="small"
              startIcon={<ContentCopyIcon />}
              onClick={() => handleCopy(ports.join('\n'))}
            >
              {t('randomPortGenerator.copyAll')}
            </Button>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {ports.map((port, i) => (
              <Tooltip key={i} title={t('common.copy')}>
                <Chip
                  label={port}
                  onClick={() => handleCopy(String(port))}
                  icon={<ContentCopyIcon sx={{ fontSize: '14px !important' }} />}
                  sx={{ fontFamily: 'monospace', fontSize: 15 }}
                />
              </Tooltip>
            ))}
          </Box>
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

export default RandomPortGenerator;
