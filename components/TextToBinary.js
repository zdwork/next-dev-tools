'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Divider, Stack, Alert,
  ToggleButton, ToggleButtonGroup
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function textToBinary(text) {
  return Array.from(text)
    .map(c => c.charCodeAt(0).toString(2).padStart(8, '0'))
    .join(' ');
}

function textToHex(text) {
  return Array.from(text)
    .map(c => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
}

function binaryToText(bin) {
  const parts = bin.trim().split(/\s+/);
  const result = parts.map(b => {
    if (!/^[01]{1,8}$/.test(b)) return null;
    return String.fromCharCode(parseInt(b, 2));
  });
  if (result.some(c => c === null)) return null;
  return result.join('');
}

function hexToText(hex) {
  const parts = hex.trim().split(/\s+/);
  const result = parts.map(h => {
    if (!/^[0-9a-fA-F]{1,2}$/.test(h)) return null;
    return String.fromCharCode(parseInt(h, 16));
  });
  if (result.some(c => c === null)) return null;
  return result.join('');
}

const TextToBinary = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [mode, setMode] = useState('encode'); // 'encode' | 'decode'
  const [decodeFormat, setDecodeFormat] = useState('binary'); // 'binary' | 'hex'
  const [input, setInput] = useState('Hello');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const encodeResult = useMemo(() => {
    if (mode !== 'encode' || !input) return null;
    return {
      binary: textToBinary(input),
      hex: textToHex(input),
    };
  }, [input, mode]);

  const decodeResult = useMemo(() => {
    if (mode !== 'decode' || !input.trim()) return null;
    const text = decodeFormat === 'binary' ? binaryToText(input) : hexToText(input);
    if (text === null) return { error: true };
    return { text };
  }, [input, mode, decodeFormat]);

  const ResultRow = ({ label, value }) => (
    <Box>
      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
        {label}
      </Typography>
      <Box sx={{ position: 'relative' }}>
        <TextField
          fullWidth
          multiline
          rows={3}
          value={value}
          InputProps={{
            readOnly: true,
            sx: { fontFamily: 'monospace', fontSize: '0.8rem', pr: 5 },
          }}
          size="small"
        />
        <Tooltip title={t('common.copy')}>
          <IconButton
            size="small"
            sx={{ position: 'absolute', top: 8, right: 8 }}
            onClick={() => handleCopy(value)}
          >
            <ContentCopyIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('textToBinary.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Stack spacing={3}>
          {/* Mode toggle */}
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <ToggleButtonGroup
              value={mode}
              exclusive
              onChange={(_, val) => { if (val) { setMode(val); setInput(''); } }}
              size="small"
            >
              <ToggleButton value="encode">{t('textToBinary.encode')}</ToggleButton>
              <ToggleButton value="decode">{t('textToBinary.decode')}</ToggleButton>
            </ToggleButtonGroup>

            {mode === 'decode' && (
              <ToggleButtonGroup
                value={decodeFormat}
                exclusive
                onChange={(_, val) => { if (val) setDecodeFormat(val); }}
                size="small"
              >
                <ToggleButton value="binary">{t('textToBinary.binary')}</ToggleButton>
                <ToggleButton value="hex">{t('textToBinary.hex')}</ToggleButton>
              </ToggleButtonGroup>
            )}
          </Box>

          {/* Input */}
          <TextField
            fullWidth
            multiline
            rows={4}
            label={mode === 'encode' ? t('textToBinary.textInput') : t('textToBinary.binaryInput')}
            placeholder={
              mode === 'encode'
                ? 'Hello'
                : decodeFormat === 'binary'
                  ? '01001000 01100101 01101100 01101100 01101111'
                  : '48 65 6C 6C 6F'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            InputProps={{ sx: { fontFamily: 'monospace' } }}
          />

          {/* Encode results */}
          {mode === 'encode' && encodeResult && (
            <>
              <Divider />
              <ResultRow label={t('textToBinary.binaryOutput')} value={encodeResult.binary} />
              <ResultRow label={t('textToBinary.hexOutput')} value={encodeResult.hex} />
            </>
          )}

          {/* Decode result */}
          {mode === 'decode' && decodeResult && (
            <>
              <Divider />
              {decodeResult.error ? (
                <Alert severity="error">{t('textToBinary.invalidInput')}</Alert>
              ) : (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    {t('textToBinary.textOutput')}
                  </Typography>
                  <Box sx={{ position: 'relative' }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      value={decodeResult.text}
                      InputProps={{ readOnly: true, sx: { pr: 5 } }}
                      size="small"
                    />
                    <Tooltip title={t('common.copy')}>
                      <IconButton
                        size="small"
                        sx={{ position: 'absolute', top: 8, right: 8 }}
                        onClick={() => handleCopy(decodeResult.text)}
                      >
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              )}
            </>
          )}
        </Stack>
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

export default TextToBinary;
