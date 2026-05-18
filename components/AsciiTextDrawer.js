'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Select, MenuItem, FormControl, InputLabel, Stack, CircularProgress
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import figlet from 'figlet';

const FONTS = ['Standard', 'Big', 'Small', 'Banner', 'Block'];

const AsciiTextDrawer = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const [text, setText] = useState('Hello');
  const [font, setFont] = useState('Standard');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    figlet.defaults({ fontPath: 'https://cdn.jsdelivr.net/npm/figlet/fonts' });
    figlet.preloadFonts(FONTS, () => {
      setFontsReady(true);
    });
  }, []);

  const handleGenerate = useCallback(() => {
    if (!text.trim() || !fontsReady) return;
    setLoading(true);
    setError('');
    figlet.text(text, { font }, (err, data) => {
      setLoading(false);
      if (err) {
        setError(err.message || t('asciiTextDrawer.error'));
        setResult('');
      } else {
        setResult(data || '');
      }
    });
  }, [text, font, fontsReady, t]);

  useEffect(() => {
    if (fontsReady && text.trim()) {
      handleGenerate();
    }
  }, [font, fontsReady]);

  const handleCopy = useCallback((content) => {
    if (!content) return;
    navigator.clipboard.writeText(String(content))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('asciiTextDrawer.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems={isMobile ? 'stretch' : 'flex-start'}>
            <TextField
              label={t('asciiTextDrawer.textLabel')}
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              fullWidth
              placeholder={t('asciiTextDrawer.textPlaceholder')}
            />
            <FormControl sx={{ minWidth: 140 }}>
              <InputLabel>{t('asciiTextDrawer.font')}</InputLabel>
              <Select
                value={font}
                label={t('asciiTextDrawer.font')}
                onChange={e => setFont(e.target.value)}
              >
                {FONTS.map(f => (
                  <MenuItem key={f} value={f}>{f}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              onClick={handleGenerate}
              disabled={!text.trim() || !fontsReady || loading}
              startIcon={loading ? <CircularProgress size={16} /> : undefined}
            >
              {!fontsReady ? t('asciiTextDrawer.loading') : t('asciiTextDrawer.generate')}
            </Button>
          </Box>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        {error && (
          <Typography color="error" variant="body2" sx={{ mb: 1 }}>{error}</Typography>
        )}
        <Box
          component="pre"
          sx={{
            fontFamily: 'monospace',
            fontSize: isMobile ? 9 : 12,
            lineHeight: 1.3,
            overflowX: 'auto',
            whiteSpace: 'pre',
            minHeight: 80,
            bgcolor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.50',
            p: 2,
            borderRadius: 1,
            color: 'text.primary',
          }}
        >
          {result || (loading ? t('asciiTextDrawer.generating') : t('asciiTextDrawer.outputPlaceholder'))}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<ContentCopyIcon />}
            onClick={() => handleCopy(result)}
            disabled={!result}
          >
            {t('common.copy')}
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

export default AsciiTextDrawer;
