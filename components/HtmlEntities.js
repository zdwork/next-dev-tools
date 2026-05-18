'use client';
import React, { useState, useCallback } from 'react';
import { Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack, Tabs, Tab } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const ENTITY_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '/': '&#x2F;',
  '`': '&#x60;',
  '=': '&#x3D;',
};

const DECODE_MAP = Object.fromEntries(Object.entries(ENTITY_MAP).map(([k, v]) => [v, k]));

function encodeHtmlEntities(str) {
  return str.replace(/[&<>"'`=\/]/g, s => ENTITY_MAP[s]);
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#x60;/g, '`')
    .replace(/&#x3D;/g, '=')
    .replace(/&[a-zA-Z]+;/g, m => {
      const tmp = document.createElement('textarea');
      tmp.innerHTML = m;
      return tmp.value;
    })
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

const HtmlEntities = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tab, setTab] = useState(0);
  const [encodeInput, setEncodeInput] = useState('');
  const [decodeInput, setDecodeInput] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const encodeOutput = useCallback(() => encodeHtmlEntities(encodeInput), [encodeInput])();
  const decodeOutput = useCallback(() => {
    try { return decodeHtmlEntities(decodeInput); } catch { return ''; }
  }, [decodeInput])();

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('htmlEntities.title')}
      </Typography>

      <Paper elevation={2} sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} centered>
          <Tab label={t('htmlEntities.encode')} />
          <Tab label={t('htmlEntities.decode')} />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Stack spacing={2}>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" gutterBottom>{t('htmlEntities.inputText')}</Typography>
            <TextField
              multiline minRows={5} maxRows={15} fullWidth
              value={encodeInput}
              onChange={e => setEncodeInput(e.target.value)}
              placeholder='<h1>Hello "World" & more</h1>'
              slotProps={{ htmlInput: { style: { fontFamily: 'monospace', fontSize: 14 } } }}
            />
          </Paper>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" gutterBottom>{t('htmlEntities.encodedOutput')}</Typography>
            <TextField
              multiline minRows={5} maxRows={15} fullWidth
              value={encodeOutput}
              InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 14 } }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
              <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={() => handleCopy(encodeOutput)} disabled={!encodeOutput}>
                {t('common.copy')}
              </Button>
            </Box>
          </Paper>
        </Stack>
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" gutterBottom>{t('htmlEntities.inputEntities')}</Typography>
            <TextField
              multiline minRows={5} maxRows={15} fullWidth
              value={decodeInput}
              onChange={e => setDecodeInput(e.target.value)}
              placeholder='&lt;h1&gt;Hello &amp; World&lt;/h1&gt;'
              slotProps={{ htmlInput: { style: { fontFamily: 'monospace', fontSize: 14 } } }}
            />
          </Paper>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" gutterBottom>{t('htmlEntities.decodedOutput')}</Typography>
            <TextField
              multiline minRows={5} maxRows={15} fullWidth
              value={decodeOutput}
              InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 14 } }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
              <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={() => handleCopy(decodeOutput)} disabled={!decodeOutput}>
                {t('common.copy')}
              </Button>
            </Box>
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

export default HtmlEntities;
