'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Table, TableBody, TableCell, TableContainer,
  TableRow, Alert, Stack, Chip, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function ipToInt(ip) {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return NaN;
  const nums = parts.map(Number);
  if (nums.some(n => isNaN(n) || n < 0 || n > 255)) return NaN;
  return ((nums[0] << 24) | (nums[1] << 16) | (nums[2] << 8) | nums[3]) >>> 0;
}

function intToIp(n) {
  return [24, 16, 8, 0].map(s => (n >>> s) & 0xff).join('.');
}

function parseCidr(cidr) {
  const [ipStr, prefixStr] = cidr.trim().split('/');
  const prefix = parseInt(prefixStr, 10);
  if (isNaN(prefix) || prefix < 0 || prefix > 32) return null;
  const ipInt = ipToInt(ipStr);
  if (isNaN(ipInt)) return null;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const start = (ipInt & mask) >>> 0;
  const end = (start | (~mask >>> 0)) >>> 0;
  return { start, end, prefix };
}

function intToCidrList(start, end) {
  const cidrs = [];
  let current = start;
  while (current <= end) {
    let maxSize = 32;
    while (maxSize > 0) {
      const mask = (0xffffffff << (32 - (maxSize - 1))) >>> 0;
      if ((current & mask) !== current) break;
      const rangeEnd = (current | (~((0xffffffff << (32 - (maxSize - 1))) >>> 0) >>> 0)) >>> 0;
      if (rangeEnd > end) break;
      maxSize--;
    }
    cidrs.push(`${intToIp(current)}/${maxSize}`);
    current = (current + Math.pow(2, 32 - maxSize)) >>> 0;
    if (current === 0) break;
  }
  return cidrs;
}

const Ipv4RangeExpander = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [mode, setMode] = useState('range');
  const [startIp, setStartIp] = useState('192.168.1.0');
  const [endIp, setEndIp] = useState('192.168.1.255');
  const [cidr, setCidr] = useState('192.168.1.0/24');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const result = useMemo(() => {
    try {
      let start, end;
      if (mode === 'cidr') {
        const parsed = parseCidr(cidr);
        if (!parsed) return null;
        start = parsed.start;
        end = parsed.end;
      } else {
        start = ipToInt(startIp);
        end = ipToInt(endIp);
        if (isNaN(start) || isNaN(end)) return null;
        if (start > end) return null;
      }
      const count = end - start + 1;
      const cidrs = intToCidrList(start, end);
      const ips = count <= 256 ? Array.from({ length: count }, (_, i) => intToIp(start + i)) : null;
      return { start: intToIp(start), end: intToIp(end), count, cidrs, ips };
    } catch {
      return null;
    }
  }, [mode, startIp, endIp, cidr]);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('ipv4RangeExpander.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <Button
            variant={mode === 'range' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => setMode('range')}
          >
            {t('ipv4RangeExpander.modeRange')}
          </Button>
          <Button
            variant={mode === 'cidr' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => setMode('cidr')}
          >
            {t('ipv4RangeExpander.modeCidr')}
          </Button>
        </Stack>

        {mode === 'range' ? (
          <Stack direction={isMobile ? 'column' : 'row'} spacing={2}>
            <TextField
              label={t('ipv4RangeExpander.startIp')}
              value={startIp}
              onChange={e => setStartIp(e.target.value)}
              size="small"
              fullWidth
              slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
            />
            <TextField
              label={t('ipv4RangeExpander.endIp')}
              value={endIp}
              onChange={e => setEndIp(e.target.value)}
              size="small"
              fullWidth
              slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
            />
          </Stack>
        ) : (
          <TextField
            label={t('ipv4RangeExpander.cidrInput')}
            value={cidr}
            onChange={e => setCidr(e.target.value)}
            size="small"
            fullWidth
            slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
          />
        )}
      </Paper>

      {result ? (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <TableContainer>
            <Table size="small">
              <TableBody>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '35%' }}>{t('ipv4RangeExpander.startIp')}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{result.start}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t('ipv4RangeExpander.endIp')}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{result.end}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t('ipv4RangeExpander.totalCount')}</TableCell>
                  <TableCell>{result.count.toLocaleString()}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="subtitle2">{t('ipv4RangeExpander.cidrRepresentation')}</Typography>
            <Button
              size="small"
              startIcon={<ContentCopyIcon />}
              onClick={() => handleCopy(result.cidrs.join('\n'))}
            >
              {t('common.copy')}
            </Button>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {result.cidrs.map(c => (
              <Chip key={c} label={c} size="small" sx={{ fontFamily: 'monospace' }} onClick={() => handleCopy(c)} />
            ))}
          </Box>

          {result.ips && (
            <>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle2">{t('ipv4RangeExpander.allIps')}</Typography>
                <Button
                  size="small"
                  startIcon={<ContentCopyIcon />}
                  onClick={() => handleCopy(result.ips.join('\n'))}
                >
                  {t('common.copy')}
                </Button>
              </Box>
              <Box
                component="pre"
                sx={{
                  fontFamily: 'monospace',
                  fontSize: 12,
                  bgcolor: 'action.hover',
                  p: 1.5,
                  borderRadius: 1,
                  maxHeight: 300,
                  overflow: 'auto',
                  m: 0,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all',
                }}
              >
                {result.ips.join('\n')}
              </Box>
            </>
          )}
        </Paper>
      ) : (startIp || endIp || cidr) ? (
        <Alert severity="error">{t('ipv4RangeExpander.invalidInput')}</Alert>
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

export default Ipv4RangeExpander;
