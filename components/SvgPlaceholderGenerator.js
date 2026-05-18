'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, IconButton, Tooltip, Stack, Divider, Tab, Tabs
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function generateSvg({ width, height, bgColor, textColor, text, fontSize }) {
  const displayText = text || `${width}×${height}`;
  const svgText = displayText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bgColor}"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="${fontSize}" fill="${textColor}">${svgText}</text>
</svg>`;
}

const SvgPlaceholderGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [width, setWidth] = useState(400);
  const [height, setHeight] = useState(300);
  const [bgColor, setBgColor] = useState('#cccccc');
  const [textColor, setTextColor] = useState('#333333');
  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState(24);
  const [tab, setTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const svg = useMemo(() => generateSvg({ width, height, bgColor, textColor, text, fontSize }), [width, height, bgColor, textColor, text, fontSize]);
  const dataUrl = useMemo(() => `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`, [svg]);
  const imgTag = useMemo(() => `<img src="${dataUrl}" alt="${text || `${width}x${height}`}" width="${width}" height="${height}" />`, [dataUrl, text, width, height]);

  const handleCopy = useCallback((val) => {
    navigator.clipboard.writeText(val)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `placeholder-${width}x${height}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [svg, width, height]);

  const outputs = [
    { label: t('svgPlaceholderGenerator.svgCode'), value: svg },
    { label: t('svgPlaceholderGenerator.dataUrl'), value: dataUrl },
    { label: t('svgPlaceholderGenerator.imgTag'), value: imgTag },
  ];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('svgPlaceholderGenerator.title')}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 3 }}>
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, flex: 1 }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <TextField
                label={t('svgPlaceholderGenerator.width')}
                type="number"
                value={width}
                onChange={e => setWidth(Math.max(1, Number(e.target.value) || 1))}
                size="small"
                slotProps={{ htmlInput: { min: 1 } }}
                fullWidth
              />
              <TextField
                label={t('svgPlaceholderGenerator.height')}
                type="number"
                value={height}
                onChange={e => setHeight(Math.max(1, Number(e.target.value) || 1))}
                size="small"
                slotProps={{ htmlInput: { min: 1 } }}
                fullWidth
              />
            </Stack>

            <Stack direction="row" spacing={2} alignItems="center">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                <Typography variant="body2" noWrap>{t('svgPlaceholderGenerator.bgColor')}:</Typography>
                <Box
                  component="input"
                  type="color"
                  value={bgColor}
                  onChange={e => setBgColor(e.target.value)}
                  sx={{ width: 40, height: 32, border: 'none', cursor: 'pointer', borderRadius: 1 }}
                />
                <TextField
                  value={bgColor}
                  onChange={e => setBgColor(e.target.value)}
                  size="small"
                  sx={{ flex: 1 }}
                  slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
                />
              </Box>
            </Stack>

            <Stack direction="row" spacing={2} alignItems="center">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                <Typography variant="body2" noWrap>{t('svgPlaceholderGenerator.textColor')}:</Typography>
                <Box
                  component="input"
                  type="color"
                  value={textColor}
                  onChange={e => setTextColor(e.target.value)}
                  sx={{ width: 40, height: 32, border: 'none', cursor: 'pointer', borderRadius: 1 }}
                />
                <TextField
                  value={textColor}
                  onChange={e => setTextColor(e.target.value)}
                  size="small"
                  sx={{ flex: 1 }}
                  slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
                />
              </Box>
            </Stack>

            <TextField
              label={t('svgPlaceholderGenerator.customText')}
              value={text}
              onChange={e => setText(e.target.value)}
              size="small"
              fullWidth
              placeholder={`${width}×${height}`}
            />

            <TextField
              label={t('svgPlaceholderGenerator.fontSize')}
              type="number"
              value={fontSize}
              onChange={e => setFontSize(Math.max(8, Number(e.target.value) || 8))}
              size="small"
              slotProps={{ htmlInput: { min: 8 } }}
            />
          </Stack>
        </Paper>

        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <Typography variant="subtitle2" gutterBottom>{t('svgPlaceholderGenerator.preview')}</Typography>
          <Box
            sx={{
              maxWidth: '100%',
              maxHeight: 300,
              overflow: 'hidden',
              border: '1px dashed',
              borderColor: 'divider',
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={dataUrl}
              alt="preview"
              style={{ maxWidth: '100%', maxHeight: 280, display: 'block' }}
            />
          </Box>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownload}
            sx={{ mt: 2 }}
          >
            {t('svgPlaceholderGenerator.downloadSvg')}
          </Button>
        </Paper>
      </Box>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mt: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
          {outputs.map((o, i) => (
            <Tab key={i} label={o.label} />
          ))}
        </Tabs>
        {outputs.map((o, i) => (
          <Box key={i} sx={{ display: tab === i ? 'block' : 'none' }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
              <Button size="small" startIcon={<ContentCopyIcon />} onClick={() => handleCopy(o.value)}>
                {t('common.copy')}
              </Button>
            </Box>
            <Box
              component="pre"
              sx={{
                fontFamily: 'monospace',
                fontSize: 11,
                bgcolor: 'action.hover',
                p: 1.5,
                borderRadius: 1,
                maxHeight: 200,
                overflow: 'auto',
                m: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}
            >
              {o.value}
            </Box>
          </Box>
        ))}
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

export default SvgPlaceholderGenerator;
