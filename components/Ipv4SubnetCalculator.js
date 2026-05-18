'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, IconButton, Tooltip, Table, TableBody, TableCell,
  TableContainer, TableRow, Stack, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function ipToInt(ip) {
  return ip.split('.').reduce((acc, oct) => (acc << 8) + parseInt(oct, 10), 0) >>> 0;
}

function intToIp(n) {
  return [24, 16, 8, 0].map(s => (n >>> s) & 0xff).join('.');
}

function getIpClass(firstOctet) {
  if (firstOctet < 128) return 'A';
  if (firstOctet < 192) return 'B';
  if (firstOctet < 224) return 'C';
  if (firstOctet < 240) return 'D';
  return 'E';
}

function toBinaryOctets(n) {
  return [24, 16, 8, 0]
    .map(s => ((n >>> s) & 0xff).toString(2).padStart(8, '0'))
    .join('.');
}

function calcSubnet(cidr) {
  const parts = cidr.trim().split('/');
  if (parts.length !== 2) return null;
  const ipStr = parts[0];
  const prefix = parseInt(parts[1], 10);
  if (isNaN(prefix) || prefix < 0 || prefix > 32) return null;
  const octets = ipStr.split('.');
  if (octets.length !== 4 || octets.some(o => isNaN(parseInt(o)) || parseInt(o) < 0 || parseInt(o) > 255)) return null;

  const ipInt = ipToInt(ipStr);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const firstUsable = prefix < 31 ? network + 1 : network;
  const lastUsable = prefix < 31 ? broadcast - 1 : broadcast;
  const totalHosts = Math.pow(2, 32 - prefix);
  const usableHosts = prefix < 31 ? totalHosts - 2 : totalHosts;

  return {
    ipInt,
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstUsable: intToIp(firstUsable),
    lastUsable: intToIp(lastUsable),
    subnetMask: intToIp(mask),
    wildcardMask: intToIp(wildcard),
    prefix,
    totalHosts,
    usableHosts,
    ipClass: getIpClass(parseInt(octets[0], 10)),
    ipBinary: toBinaryOctets(ipInt),
    maskBinary: toBinaryOctets(mask),
  };
}

const Ipv4SubnetCalculator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('192.168.1.0/24');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const result = useMemo(() => calcSubnet(input), [input]);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const rows = result ? [
    { label: t('ipv4SubnetCalculator.networkAddress'), value: result.network },
    { label: t('ipv4SubnetCalculator.broadcastAddress'), value: result.broadcast },
    { label: t('ipv4SubnetCalculator.firstUsableIp'), value: result.firstUsable },
    { label: t('ipv4SubnetCalculator.lastUsableIp'), value: result.lastUsable },
    { label: t('ipv4SubnetCalculator.subnetMask'), value: result.subnetMask },
    { label: t('ipv4SubnetCalculator.wildcardMask'), value: result.wildcardMask },
    { label: t('ipv4SubnetCalculator.totalHosts'), value: result.totalHosts.toLocaleString() },
    { label: t('ipv4SubnetCalculator.usableHosts'), value: result.usableHosts.toLocaleString() },
    { label: t('ipv4SubnetCalculator.ipClass'), value: `Class ${result.ipClass}` },
    { label: t('ipv4SubnetCalculator.ipBinary'), value: result.ipBinary, mono: true },
    { label: t('ipv4SubnetCalculator.maskBinary'), value: result.maskBinary, mono: true },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('ipv4SubnetCalculator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems="flex-start">
          <TextField
            label={t('ipv4SubnetCalculator.inputLabel')}
            placeholder="192.168.1.0/24"
            value={input}
            onChange={e => setInput(e.target.value)}
            fullWidth
            size="small"
            slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
          />
        </Stack>
      </Paper>

      {result ? (
        <Paper elevation={2} sx={{ p: isMobile ? 1 : 2 }}>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.label} sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ fontWeight: 600, width: isMobile ? '45%' : '35%', whiteSpace: 'nowrap', color: 'text.secondary', fontSize: isMobile ? 12 : 14 }}>
                      {row.label}
                    </TableCell>
                    <TableCell sx={{ fontFamily: row.mono ? 'monospace' : 'inherit', fontSize: isMobile ? 12 : 14, wordBreak: 'break-all' }}>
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
      ) : input.trim() ? (
        <Alert severity="error">{t('ipv4SubnetCalculator.invalidInput')}</Alert>
      ) : null}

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

export default Ipv4SubnetCalculator;
