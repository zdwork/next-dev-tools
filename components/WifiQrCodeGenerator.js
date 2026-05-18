'use client';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Select, MenuItem, FormControl, InputLabel,
  FormControlLabel, Switch, Stack, Snackbar
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function buildWifiString({ ssid, password, encryption, hidden }) {
  const escape = s => s.replace(/[\\;,"]/g, c => '\\' + c);
  const H = hidden ? 'H:true' : 'H:false';
  if (encryption === 'nopass') {
    return `WIFI:T:nopass;S:${escape(ssid)};;`;
  }
  return `WIFI:T:${encryption};S:${escape(ssid)};P:${escape(password)};${H};;`;
}

const WifiQrCodeGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const canvasRef = useRef(null);
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [encryption, setEncryption] = useState('WPA');
  const [hidden, setHidden] = useState(false);
  const [error, setError] = useState('');

  const generate = useCallback(async () => {
    if (!ssid.trim()) return;
    const wifiStr = buildWifiString({ ssid, password, encryption, hidden });
    try {
      const QRCode = (await import('qrcode')).default;
      await QRCode.toCanvas(canvasRef.current, wifiStr, {
        width: 256,
        errorCorrectionLevel: 'M',
        margin: 2,
      });
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [ssid, password, encryption, hidden]);

  useEffect(() => {
    generate();
  }, [generate]);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `wifi-${ssid || 'qr'}.png`;
    a.click();
  }, [ssid]);

  const wifiString = ssid ? buildWifiString({ ssid, password, encryption, hidden }) : '';

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('wifiQrCodeGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            label={t('wifiQrCodeGenerator.ssid')}
            value={ssid}
            onChange={e => setSsid(e.target.value)}
            fullWidth
            size="small"
            required
          />

          <Stack direction={isMobile ? 'column' : 'row'} spacing={2}>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>{t('wifiQrCodeGenerator.encryption')}</InputLabel>
              <Select
                value={encryption}
                label={t('wifiQrCodeGenerator.encryption')}
                onChange={e => setEncryption(e.target.value)}
              >
                <MenuItem value="WPA">WPA/WPA2</MenuItem>
                <MenuItem value="WEP">WEP</MenuItem>
                <MenuItem value="nopass">{t('wifiQrCodeGenerator.noPass')}</MenuItem>
              </Select>
            </FormControl>

            {encryption !== 'nopass' && (
              <TextField
                label={t('wifiQrCodeGenerator.password')}
                value={password}
                onChange={e => setPassword(e.target.value)}
                type="password"
                fullWidth
                size="small"
              />
            )}
          </Stack>

          <FormControlLabel
            control={<Switch checked={hidden} onChange={e => setHidden(e.target.checked)} />}
            label={t('wifiQrCodeGenerator.hidden')}
          />
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          {!ssid.trim() ? (
            <Typography color="text.secondary">{t('wifiQrCodeGenerator.enterSsid')}</Typography>
          ) : null}
          <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden', maxWidth: '100%', display: ssid.trim() ? 'block' : 'none' }}>
            <canvas ref={canvasRef} style={{ display: 'block', maxWidth: '100%' }} />
          </Box>
          {wifiString && (
            <Box
              component="code"
              sx={{
                display: 'block',
                width: '100%',
                p: 1,
                bgcolor: 'action.hover',
                borderRadius: 1,
                fontSize: 11,
                fontFamily: 'monospace',
                wordBreak: 'break-all',
              }}
            >
              {wifiString}
            </Box>
          )}
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleDownload}
            disabled={!ssid.trim() || !!error}
          >
            {t('wifiQrCodeGenerator.download')}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default WifiQrCodeGenerator;
