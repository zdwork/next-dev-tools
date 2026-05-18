'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Divider, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import tinycolor from 'tinycolor2';

const ColorConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('#3b82f6');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const color = tinycolor(trimmed);
    if (!color.isValid()) return { error: true };

    const rgb = color.toRgb();
    const hsl = color.toHsl();
    const hsv = color.toHsv();
    const hex = color.toHexString();

    // CMYK conversion
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const k = 1 - Math.max(r, g, b);
    const c = k === 1 ? 0 : (1 - r - k) / (1 - k);
    const m = k === 1 ? 0 : (1 - g - k) / (1 - k);
    const y = k === 1 ? 0 : (1 - b - k) / (1 - k);

    return {
      error: false,
      hex: hex.toUpperCase(),
      hexWithAlpha: color.toHex8String().toUpperCase(),
      rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
      rgba: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})`,
      hsl: `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s * 100)}%, ${Math.round(hsl.l * 100)}%)`,
      hsla: `hsla(${Math.round(hsl.h)}, ${Math.round(hsl.s * 100)}%, ${Math.round(hsl.l * 100)}%, ${hsl.a})`,
      hsv: `hsv(${Math.round(hsv.h)}, ${Math.round(hsv.s * 100)}%, ${Math.round(hsv.v * 100)}%)`,
      cmyk: `cmyk(${Math.round(c * 100)}%, ${Math.round(m * 100)}%, ${Math.round(y * 100)}%, ${Math.round(k * 100)}%)`,
      css: hex,
      isLight: color.isLight(),
    };
  }, [input]);

  const handleColorPickerChange = (e) => {
    setInput(e.target.value);
  };

  const rows = result && !result.error ? [
    { label: 'HEX', value: result.hex },
    { label: 'HEX (with alpha)', value: result.hexWithAlpha },
    { label: 'RGB', value: result.rgb },
    { label: 'RGBA', value: result.rgba },
    { label: 'HSL', value: result.hsl },
    { label: 'HSLA', value: result.hsla },
    { label: 'HSV', value: result.hsv },
    { label: 'CMYK', value: result.cmyk },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('colorConverter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems={isMobile ? 'stretch' : 'center'}>
          <TextField
            fullWidth
            label={t('colorConverter.inputLabel')}
            placeholder="#3b82f6 / rgb(59,130,246) / hsl(217,91%,60%)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            size="medium"
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
              {t('colorConverter.colorPicker')}
            </Typography>
            <Box
              component="input"
              type="color"
              value={result && !result.error ? result.css : '#3b82f6'}
              onChange={handleColorPickerChange}
              sx={{
                width: 48,
                height: 48,
                border: 'none',
                borderRadius: 1,
                cursor: 'pointer',
                padding: 0,
              }}
            />
          </Box>
        </Stack>

        {result?.error && (
          <Typography color="error" variant="body2" sx={{ mt: 1 }}>
            {t('colorConverter.invalidColor')}
          </Typography>
        )}
      </Paper>

      {result && !result.error && (
        <Stack spacing={2}>
          {/* Color preview */}
          <Paper elevation={2} sx={{ overflow: 'hidden' }}>
            <Box sx={{
              height: 80,
              bgcolor: result.css,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Typography
                variant="body1"
                sx={{
                  color: result.isLight ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.9)',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                }}
              >
                {result.hex}
              </Typography>
            </Box>

            {rows.map((row, idx) => (
              <Box key={row.label}>
                <Divider />
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: isMobile ? 2 : 3,
                  py: 1.5,
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ minWidth: 160 }}>
                    {row.label}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, justifyContent: 'flex-end' }}>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                      {row.value}
                    </Typography>
                    <Tooltip title={t('common.copy')}>
                      <IconButton size="small" onClick={() => handleCopy(row.value)}>
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </Box>
            ))}
          </Paper>
        </Stack>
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

export default ColorConverter;
