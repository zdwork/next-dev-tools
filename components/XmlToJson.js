'use client';
import React, { useState, useMemo } from 'react';
import { Container, Box, Typography, TextField, IconButton, Alert, Snackbar } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { XMLParser } from 'fast-xml-parser';

const XmlToJson = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: null };
    try {
      const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
      const result = parser.parse(input);
      return { output: JSON.stringify(result, null, 2), error: null };
    } catch (e) {
      return { output: '', error: e.message };
    }
  }, [input]);

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '1100px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('xmlToJson.title')}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>Input (XML)</Typography>
          <TextField
            fullWidth
            multiline
            rows={isMobile ? 8 : 15}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Paste your XML here..."
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle1">Output (JSON)</Typography>
            <IconButton size="small" onClick={() => handleCopy(output)} disabled={!output}>
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Box>
          {error
            ? <Alert severity="error" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{error}</Alert>
            : <TextField
                fullWidth
                multiline
                rows={isMobile ? 8 : 15}
                value={output}
                InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 13 } }}
                placeholder="JSON output will appear here..."
              />
          }
        </Box>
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

export default XmlToJson;
