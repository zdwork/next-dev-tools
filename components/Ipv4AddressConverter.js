'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField,
  Snackbar, IconButton, Tooltip, Table, TableBody, TableCell,
  TableContainer, TableRow, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function ipToInt(ip) {
  const octets = ip.split('.');
  if (octets.length !== 4) return null;
  const nums = octets.map(o => parseInt(o, 10));
  if (nums.some(n => isNaN(n) || n < 0 || n > 255)) return null;
  return nums.reduce((acc, n) => (acc * 256 + n), 0) >>> 0;
}

function ipToBinaryOctets(ip) {
  return ip.split('.').map(o => parseInt(o, 10).toString(2).padStart(8, '0')).join('.');
}

function convertIpv4(ip) {
  const n = ipToInt(ip.trim());
  if (n === null) return null;
  const hex = '0x' + n.toString(16).toUpperCase().padStart(8, '0');
  const binary = ipToBinaryOctets(ip.trim());
  const mapped = `::ffff:${ip.trim()}`;
  return { decimal: n.toString(), hex, binary, mapped };
}

const Ipv4AddressConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('192.168.1.1');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const result = useMemo(() => convertIpv4(input), [input]);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const rows = result ? [
    { label: t('ipv4AddressConverter.decimal'), value: result.decimal },
    { label: t('ipv4AddressConverter.hexadecimal'), value: result.hex },
    { label: t('ipv4AddressConverter.binary'), value: result.binary, mono: true },
    { label: t('ipv4AddressConverter.ipv6Mapped'), value: result.mapped, mono: true },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('ipv4AddressConverter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          label={t('ipv4AddressConverter.inputLabel')}
          placeholder="192.168.1.1"
          value={input}
          onChange={e => setInput(e.target.value)}
          fullWidth
          size="small"
          slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
        />
      </Paper>

      {result ? (
        <Paper elevation={2} sx={{ p: isMobile ? 1 : 2 }}>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.label} sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ fontWeight: 600, width: isMobile ? '40%' : '30%', whiteSpace: 'nowrap', color: 'text.secondary', fontSize: isMobile ? 12 : 14 }}>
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
        <Alert severity="error">{t('ipv4AddressConverter.invalidInput')}</Alert>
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

export default Ipv4AddressConverter;
