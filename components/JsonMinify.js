'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, Alert, Stack, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

const JsonMinify = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [input, setInput] = useState('');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(() => {
    if (!input.trim()) return { output: '', error: null, origSize: 0, minSize: 0, ratio: 0 };
    try {
      const parsed = JSON.parse(input);
      const output = JSON.stringify(parsed);
      const origSize = new TextEncoder().encode(input).length;
      const minSize = new TextEncoder().encode(output).length;
      const ratio = origSize > 0 ? ((1 - minSize / origSize) * 100).toFixed(1) : 0;
      return { output, error: null, origSize, minSize, ratio };
    } catch (e) {
      return { output: '', error: e.message, origSize: 0, minSize: 0, ratio: 0 };
    }
  }, [input]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('jsonMinify.title')}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2 }}>
        {/* Input */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Typography variant="subtitle2" gutterBottom color="text.secondary">{t('jsonMinify.input')}</Typography>
          <TextField
            multiline
            minRows={12}
            maxRows={24}
            fullWidth
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder='{"example": "paste JSON here"}'
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
            <Button size="small" onClick={() => setInput('')} color="inherit">
              {t('common.clear')}
            </Button>
          </Box>
        </Paper>

        {/* Output */}
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 1.5 : 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">{t('jsonMinify.output')}</Typography>
            <Tooltip title={t('common.copy')}>
              <span>
                <IconButton size="small" onClick={() => handleCopy(result.output)} disabled={!result.output}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>

          {result.error && <Alert severity="error" sx={{ mb: 1, fontSize: 12 }}>{result.error}</Alert>}

          {result.output && (
            <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap', gap: 0.5 }}>
              <Chip label={`${t('jsonMinify.original')}: ${formatBytes(result.origSize)}`} size="small" />
              <Chip label={`${t('jsonMinify.minified')}: ${formatBytes(result.minSize)}`} size="small" color="primary" />
              <Chip label={`${t('jsonMinify.saved')}: ${result.ratio}%`} size="small" color="success" />
            </Stack>
          )}

          <TextField
            multiline
            minRows={12}
            maxRows={24}
            fullWidth
            value={result.output}
            InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13, wordBreak: 'break-all' } }}
            placeholder={t('jsonMinify.outputPlaceholder')}
          />
        </Paper>
      </Box>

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

export default JsonMinify;
