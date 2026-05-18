'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, Button,
  Snackbar, IconButton, Tooltip, Table, TableBody, TableCell,
  TableContainer, TableRow, Stack, Divider, TextField
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  window.crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

function formatUlaPrefix(globalIdHex) {
  const full = 'fd' + globalIdHex;
  const groups = full.match(/.{1,4}/g);
  return groups.slice(0, 3).join(':') + '::';
}

function formatFullPrefix(globalIdHex) {
  const full = 'fd' + globalIdHex + '0000';
  const groups = full.match(/.{1,4}/g);
  return groups.join(':') + '/48';
}

function generateSampleAddress(globalIdHex, subnetHex) {
  const parts = [
    'fd' + globalIdHex.slice(0, 4),
    globalIdHex.slice(4) + subnetHex.slice(0, 2),
    subnetHex.slice(2, 6),
    randomHex(2),
    randomHex(2),
    randomHex(2),
    randomHex(2),
    randomHex(2),
  ];
  return parts.join(':');
}

function generateUla() {
  const globalIdHex = randomHex(5);
  const subnetHex = randomHex(2);
  const prefix48 = formatFullPrefix(globalIdHex);
  const shortPrefix = formatUlaPrefix(globalIdHex);
  const subnet = `${shortPrefix.replace('::', ':' + subnetHex + ':')}/64`;
  const sample = generateSampleAddress(globalIdHex, subnetHex);
  return {
    globalId: globalIdHex.match(/.{2}/g).join(':').toUpperCase(),
    prefix48: prefix48.toUpperCase(),
    shortPrefix: shortPrefix.toUpperCase(),
    subnet: subnet.toUpperCase(),
    sample: sample.toUpperCase(),
  };
}

const Ipv6UlaGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [result, setResult] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleGenerate = useCallback(() => {
    setResult(generateUla());
  }, []);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const rows = result ? [
    { label: t('ipv6UlaGenerator.globalId'), value: result.globalId, desc: t('ipv6UlaGenerator.globalIdDesc') },
    { label: t('ipv6UlaGenerator.prefix48'), value: result.prefix48, desc: t('ipv6UlaGenerator.prefix48Desc') },
    { label: t('ipv6UlaGenerator.shortPrefix'), value: result.shortPrefix, desc: t('ipv6UlaGenerator.shortPrefixDesc') },
    { label: t('ipv6UlaGenerator.subnet'), value: result.subnet, desc: t('ipv6UlaGenerator.subnetDesc') },
    { label: t('ipv6UlaGenerator.sampleAddress'), value: result.sample, desc: t('ipv6UlaGenerator.sampleAddressDesc') },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 1 }}>
        {t('ipv6UlaGenerator.title')}
      </Typography>
      <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
        {t('ipv6UlaGenerator.subtitle')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3, textAlign: 'center' }}>
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={handleGenerate}
          size="large"
        >
          {t('ipv6UlaGenerator.generate')}
        </Button>
      </Paper>

      {result && (
        <Paper elevation={2} sx={{ p: isMobile ? 1 : 2 }}>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.label} sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ width: '30%', verticalAlign: 'top' }}>
                      <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ fontSize: isMobile ? 11 : 13 }}>
                        {row.label}
                      </Typography>
                      <Typography variant="caption" color="text.disabled" sx={{ display: 'block', fontSize: isMobile ? 10 : 11 }}>
                        {row.desc}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: isMobile ? 11 : 13, wordBreak: 'break-all' }}>
                      {row.value}
                    </TableCell>
                    <TableCell sx={{ width: 40, p: 0 }}>
                      <Tooltip title={t('common.copy')}>
                        <IconButton size="small" onClick={() => handleCopy(row.value)}>
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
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

export default Ipv6UlaGenerator;
