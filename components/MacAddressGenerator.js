'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Select, MenuItem, FormControl, InputLabel,
  FormControlLabel, Switch, Stack, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function generateRandomByte() {
  return Math.floor(Math.random() * 256);
}

function generateMac(prefix, format, unicast, localAdmin) {
  const prefixParts = prefix
    ? prefix.replace(/[^0-9a-fA-F]/g, '').slice(0, 6).match(/.{1,2}/g) || []
    : [];

  const bytes = [...Array(6)].map((_, i) => {
    if (i < prefixParts.length) return parseInt(prefixParts[i], 16);
    return generateRandomByte();
  });

  if (unicast) bytes[0] = bytes[0] & 0xfe;
  if (localAdmin) bytes[0] = bytes[0] | 0x02;

  const hex = bytes.map(b => b.toString(16).padStart(2, '0').toUpperCase());
  if (format === 'colon') return hex.join(':');
  if (format === 'dash') return hex.join('-');
  return hex.join('');
}

const MacAddressGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [count, setCount] = useState(10);
  const [prefix, setPrefix] = useState('');
  const [format, setFormat] = useState('colon');
  const [unicast, setUnicast] = useState(true);
  const [localAdmin, setLocalAdmin] = useState(false);
  const [result, setResult] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleGenerate = useCallback(() => {
    const n = Math.max(1, Math.min(100, count));
    const macs = Array.from({ length: n }, () => generateMac(prefix, format, unicast, localAdmin));
    setResult(macs.join('\n'));
  }, [count, prefix, format, unicast, localAdmin]);

  const handleCopy = useCallback(() => {
    if (!result) return;
    navigator.clipboard.writeText(result)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [result, t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('macAddressGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <Stack direction={isMobile ? 'column' : 'row'} spacing={2}>
            <TextField
              label={t('macAddressGenerator.count')}
              type="number"
              value={count}
              onChange={e => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
              size="small"
              slotProps={{ htmlInput: { min: 1, max: 100 } }}
              sx={{ width: isMobile ? '100%' : 120 }}
            />
            <TextField
              label={t('macAddressGenerator.prefix')}
              placeholder="00:1A:2B"
              value={prefix}
              onChange={e => setPrefix(e.target.value)}
              size="small"
              fullWidth
              slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
              helperText={t('macAddressGenerator.prefixHint')}
            />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>{t('macAddressGenerator.format')}</InputLabel>
              <Select
                value={format}
                label={t('macAddressGenerator.format')}
                onChange={e => setFormat(e.target.value)}
              >
                <MenuItem value="colon">{t('macAddressGenerator.colon')}</MenuItem>
                <MenuItem value="dash">{t('macAddressGenerator.dash')}</MenuItem>
                <MenuItem value="none">{t('macAddressGenerator.noSeparator')}</MenuItem>
              </Select>
            </FormControl>
          </Stack>

          <Stack direction="row" spacing={2} flexWrap="wrap">
            <FormControlLabel
              control={<Switch checked={unicast} onChange={e => setUnicast(e.target.checked)} />}
              label={t('macAddressGenerator.unicast')}
            />
            <FormControlLabel
              control={<Switch checked={localAdmin} onChange={e => setLocalAdmin(e.target.checked)} />}
              label={t('macAddressGenerator.localAdmin')}
            />
          </Stack>

          <Button variant="contained" startIcon={<RefreshIcon />} onClick={handleGenerate} sx={{ alignSelf: 'flex-start' }}>
            {t('macAddressGenerator.generate')}
          </Button>
        </Stack>
      </Paper>

      {result && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2">{t('macAddressGenerator.result')}</Typography>
            <Button size="small" startIcon={<ContentCopyIcon />} onClick={handleCopy}>
              {t('common.copyAll')}
            </Button>
          </Box>
          <Box
            component="pre"
            sx={{
              fontFamily: 'monospace',
              fontSize: 13,
              bgcolor: 'action.hover',
              p: 1.5,
              borderRadius: 1,
              maxHeight: 400,
              overflow: 'auto',
              m: 0,
            }}
          >
            {result}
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

export default MacAddressGenerator;
