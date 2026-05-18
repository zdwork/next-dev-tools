'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Typography, Paper, TextField,
  Snackbar, IconButton, Tooltip, Table, TableBody, TableCell,
  TableContainer, TableRow, Alert, Stack, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const OUI_DB = {
  '00:00:0C': 'Cisco Systems',
  '00:00:5E': 'IANA (IETF Protocol Assignments)',
  '00:00:8C': 'Alloy Computer Products',
  '00:01:42': 'Cisco Systems',
  '00:04:96': 'Extreme Networks',
  '00:05:69': 'VMware',
  '00:09:0F': 'Fortinet',
  '00:0C:29': 'VMware',
  '00:0D:3A': 'Microsoft',
  '00:0E:35': 'Intel Corporate',
  '00:0F:B5': 'Netgear',
  '00:11:11': 'Cisco Systems',
  '00:12:79': 'Cisco Systems',
  '00:13:10': 'Cisco Systems',
  '00:14:22': 'Dell',
  '00:15:5D': 'Microsoft (Hyper-V)',
  '00:16:3E': 'Xen Source',
  '00:17:A4': 'Cisco Systems',
  '00:18:DE': 'Cisco Systems',
  '00:19:06': 'Cisco Systems',
  '00:1A:2B': 'Private',
  '00:1A:A0': 'Dell',
  '00:1B:11': 'D-Link',
  '00:1B:63': 'Apple',
  '00:1C:B3': 'Apple',
  '00:1D:09': 'Dell',
  '00:1E:4A': 'Qualcomm Atheros',
  '00:1E:C9': 'Apple',
  '00:1F:3F': 'Cisco-Linksys',
  '00:21:5A': 'Cisco Systems',
  '00:22:6B': 'Cisco Systems',
  '00:23:AE': 'Apple',
  '00:24:36': 'Apple',
  '00:25:00': 'Apple',
  '00:25:9C': 'Cisco Systems',
  '00:26:B9': 'Apple',
  '00:26:BB': 'Apple',
  '00:50:04': '3COM',
  '00:50:56': 'VMware',
  '00:60:2F': 'Cisco Systems',
  '00:80:C2': 'IEEE 802.1 Committee',
  '00:90:27': 'Intel',
  '00:A0:C9': 'Intel',
  '00:C0:4F': 'Dell',
  '00:D0:B7': 'Intel',
  '00:E0:4C': 'Realtek Semiconductor',
  '00:E0:81': 'Tyan Computer',
  '08:00:27': 'Oracle VirtualBox',
  '08:00:20': 'Sun Microsystems',
  '08:00:69': 'Silicon Graphics',
  '10:02:B5': 'Intel Corporate',
  '10:BF:48': 'Apple',
  '14:10:9F': 'Apple',
  '18:A9:9B': 'Hewlett Packard',
  '18:CF:5E': 'Apple',
  '1C:1B:0D': 'Apple',
  '1C:AB:A7': 'Apple',
  '20:7D:74': 'Apple',
  '20:C9:D0': 'Apple',
  '24:AB:81': 'Apple',
  '28:37:37': 'Apple',
  '2C:F0:EE': 'Apple',
  '30:10:B3': 'Apple',
  '34:15:9E': 'Apple',
  '38:0F:4A': 'Apple',
  '3C:07:54': 'Apple',
  '3C:D0:F8': 'Apple',
  '40:30:04': 'Apple',
  '44:2A:60': 'Apple',
  '48:74:6E': 'Apple',
  '4C:57:CA': 'Apple',
  '50:32:75': 'Apple',
  '50:EA:D6': 'Apple',
  '54:26:96': 'Apple',
  '58:55:CA': 'Apple',
  '5C:59:48': 'Apple',
  '60:03:08': 'Apple',
  '60:69:44': 'Apple',
  '64:20:0C': 'Apple',
  '68:5B:35': 'Apple',
  '6C:40:08': 'Apple',
  '70:73:CB': 'Apple',
  '74:E2:F5': 'Apple',
  '78:31:C1': 'Apple',
  '7C:6D:62': 'Apple',
  '80:00:6E': 'Cisco Systems',
  '80:E6:50': 'Apple',
  '84:38:35': 'Apple',
  '88:1F:A1': 'Apple',
  '8C:85:90': 'Apple',
  '90:72:40': 'Apple',
  '90:B0:ED': 'Apple',
  '94:F6:A3': 'Apple',
  '98:5A:EB': 'Apple',
  '9C:35:EB': 'Apple',
  'A0:99:9B': 'Apple',
  'A4:B1:97': 'Apple',
  'A8:5C:2C': 'Apple',
  'AC:29:3A': 'Apple',
  'AC:DE:48': 'Private',
  'B0:19:C6': 'Apple',
  'B4:4B:D2': 'Samsung Electronics',
  'B8:5D:0A': 'Apple',
  'BC:52:B7': 'Apple',
  'C0:84:7A': 'Apple',
  'C4:B3:01': 'Apple',
  'C8:69:CD': 'Apple',
  'CC:08:8D': 'Apple',
  'D0:4F:7E': 'Apple',
  'D4:61:9D': 'Apple',
  'D8:9E:3F': 'Apple',
  'DC:37:14': 'Apple',
  'E0:AC:CB': 'Apple',
  'E4:CE:8F': 'Apple',
  'E8:80:2E': 'Apple',
  'EC:35:86': 'Apple',
  'F0:99:BF': 'Apple',
  'F4:F1:5A': 'Apple',
  'F8:1E:DF': 'Apple',
  'FC:25:3F': 'Apple',
};

function normalizeMac(input) {
  const raw = input.replace(/[^0-9a-fA-F]/g, '');
  if (raw.length < 6) return null;
  const hex = raw.slice(0, 12).padEnd(12, '0').toUpperCase();
  const colon = hex.match(/.{2}/g).join(':');
  const dash = hex.match(/.{2}/g).join('-');
  const none = hex;
  const oui = colon.slice(0, 8);
  return { colon, dash, none, oui };
}

function lookupVendor(oui) {
  return OUI_DB[oui] || 'Unknown Vendor';
}

const MacAddressLookup = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('00:1A:2B:3C:4D:5E');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const result = useMemo(() => {
    const mac = normalizeMac(input);
    if (!mac) return null;
    return { ...mac, vendor: lookupVendor(mac.oui) };
  }, [input]);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const rows = result ? [
    { label: t('macAddressLookup.colon'), value: result.colon },
    { label: t('macAddressLookup.dash'), value: result.dash },
    { label: t('macAddressLookup.noSeparator'), value: result.none },
    { label: t('macAddressLookup.oui'), value: result.oui },
    { label: t('macAddressLookup.vendor'), value: result.vendor },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('macAddressLookup.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          label={t('macAddressLookup.inputLabel')}
          placeholder="00:1A:2B:3C:4D:5E"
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
                    <TableCell sx={{ fontWeight: 600, width: '35%', color: 'text.secondary', fontSize: isMobile ? 12 : 14 }}>
                      {row.label}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: isMobile ? 12 : 14 }}>
                      {row.label === t('macAddressLookup.vendor') && result.vendor === 'Unknown Vendor' ? (
                        <Chip label={row.value} size="small" color="default" />
                      ) : (
                        row.value
                      )}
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
        <Alert severity="error">{t('macAddressLookup.invalidInput')}</Alert>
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

export default MacAddressLookup;
