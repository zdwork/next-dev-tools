'use client';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Select, MenuItem, FormControl, InputLabel,
  Stack, Slider
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const QrCodeGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const canvasRef = useRef(null);
  const [text, setText] = useState('https://example.com');
  const [size, setSize] = useState(256);
  const [errorLevel, setErrorLevel] = useState('M');
  const [darkColor, setDarkColor] = useState('#000000');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [error, setError] = useState('');

  const generate = useCallback(async () => {
    if (!text.trim()) return;
    try {
      const QRCode = (await import('qrcode')).default;
      await QRCode.toCanvas(canvasRef.current, text, {
        width: size,
        errorCorrectionLevel: errorLevel,
        color: { dark: darkColor, light: lightColor },
        margin: 2,
      });
      setError('');
    } catch (e) {
      setError(e.message || t('qrCodeGenerator.generateError'));
    }
  }, [text, size, errorLevel, darkColor, lightColor, t]);

  useEffect(() => {
    generate();
  }, [generate]);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qrcode.png';
    a.click();
  }, []);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('qrCodeGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            label={t('qrCodeGenerator.inputLabel')}
            value={text}
            onChange={e => setText(e.target.value)}
            multiline
            minRows={2}
            fullWidth
            size="small"
          />

          <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems="flex-start">
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" gutterBottom display="block">
                {t('qrCodeGenerator.size')}: {size}px
              </Typography>
              <Slider
                min={128}
                max={512}
                step={64}
                value={size}
                onChange={(_, v) => setSize(v)}
                marks={[{ value: 128, label: '128' }, { value: 256, label: '256' }, { value: 512, label: '512' }]}
                valueLabelDisplay="auto"
              />
            </Box>

            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>{t('qrCodeGenerator.errorLevel')}</InputLabel>
              <Select
                value={errorLevel}
                label={t('qrCodeGenerator.errorLevel')}
                onChange={e => setErrorLevel(e.target.value)}
              >
                <MenuItem value="L">L (7%)</MenuItem>
                <MenuItem value="M">M (15%)</MenuItem>
                <MenuItem value="Q">Q (25%)</MenuItem>
                <MenuItem value="H">H (30%)</MenuItem>
              </Select>
            </FormControl>
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2">{t('qrCodeGenerator.darkColor')}:</Typography>
              <Box
                component="input"
                type="color"
                value={darkColor}
                onChange={e => setDarkColor(e.target.value)}
                sx={{ width: 40, height: 32, border: 'none', cursor: 'pointer', borderRadius: 1 }}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2">{t('qrCodeGenerator.lightColor')}:</Typography>
              <Box
                component="input"
                type="color"
                value={lightColor}
                onChange={e => setLightColor(e.target.value)}
                sx={{ width: 40, height: 32, border: 'none', cursor: 'pointer', borderRadius: 1 }}
              />
            </Box>
          </Stack>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          {error ? (
            <Typography color="error">{error}</Typography>
          ) : null}
          <Box
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              overflow: 'hidden',
              maxWidth: '100%',
            }}
          >
            <canvas ref={canvasRef} style={{ display: 'block', maxWidth: '100%' }} />
          </Box>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleDownload}
            disabled={!!error || !text.trim()}
          >
            {t('qrCodeGenerator.download')}
          </Button>
        </Box>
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

export default QrCodeGenerator;
