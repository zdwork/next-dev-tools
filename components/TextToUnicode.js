'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField,
  IconButton, Snackbar, Tooltip, Divider, Stack, Alert,
  ToggleButton, ToggleButtonGroup, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function getCodePoints(str) {
  const points = [];
  for (const char of str) {
    const cp = char.codePointAt(0);
    const hex = cp.toString(16).toUpperCase().padStart(4, '0');
    points.push({
      char,
      decimal: cp,
      hex: `0x${hex}`,
      uPlus: `U+${hex}`,
      escape: cp > 0xFFFF
        ? `\\u{${hex}}`
        : `\\u${hex}`,
      htmlEntity: `&#x${hex};`,
      htmlDecimal: `&#${cp};`,
    });
  }
  return points;
}

function parseUnicode(input) {
  const trimmed = input.trim();
  if (!trimmed) return '';

  try {
    // Handle U+XXXX U+XXXX format
    if (/U\+/i.test(trimmed)) {
      const matches = trimmed.match(/U\+([0-9A-Fa-f]{1,6})/gi);
      if (!matches) return null;
      return matches.map(m => {
        const cp = parseInt(m.slice(2), 16);
        return String.fromCodePoint(cp);
      }).join('');
    }

    // Handle \uXXXX or \u{XXXXX} format
    if (/\\u/i.test(trimmed)) {
      const replaced = trimmed
        .replace(/\\u\{([0-9A-Fa-f]+)\}/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/\\u([0-9A-Fa-f]{4})/g, (_, h) => String.fromCodePoint(parseInt(h, 16)));
      if (replaced === trimmed) return null;
      return replaced;
    }

    // Handle &#xXXXX; or &#DECIMAL; format
    if (/&#/.test(trimmed)) {
      const replaced = trimmed
        .replace(/&#x([0-9A-Fa-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)));
      return replaced;
    }

    return null;
  } catch {
    return null;
  }
}

const TextToUnicode = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [mode, setMode] = useState('encode'); // 'encode' | 'decode'
  const [input, setInput] = useState('Hello 😀');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const encodeResult = useMemo(() => {
    if (mode !== 'encode' || !input) return null;
    return getCodePoints(input);
  }, [input, mode]);

  const uPlusString = useMemo(() => {
    if (!encodeResult) return '';
    return encodeResult.map(p => p.uPlus).join(' ');
  }, [encodeResult]);

  const escapeString = useMemo(() => {
    if (!encodeResult) return '';
    return encodeResult.map(p => p.escape).join('');
  }, [encodeResult]);

  const htmlEntityString = useMemo(() => {
    if (!encodeResult) return '';
    return encodeResult.map(p => p.htmlEntity).join('');
  }, [encodeResult]);

  const decodeResult = useMemo(() => {
    if (mode !== 'decode' || !input.trim()) return null;
    const result = parseUnicode(input);
    if (result === null) return { error: true };
    return { text: result };
  }, [input, mode]);

  const columns = isMobile
    ? ['char', 'uPlus', 'escape']
    : ['char', 'decimal', 'hex', 'uPlus', 'escape', 'htmlEntity'];

  const colLabels = {
    char: t('textToUnicode.colChar'),
    decimal: t('textToUnicode.colDecimal'),
    hex: t('textToUnicode.colHex'),
    uPlus: 'U+',
    escape: '\\u',
    htmlEntity: 'HTML Entity',
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('textToUnicode.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Stack spacing={3}>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <ToggleButtonGroup
              value={mode}
              exclusive
              onChange={(_, val) => { if (val) { setMode(val); setInput(''); } }}
              size="small"
            >
              <ToggleButton value="encode">{t('textToUnicode.textToUnicode')}</ToggleButton>
              <ToggleButton value="decode">{t('textToUnicode.unicodeToText')}</ToggleButton>
            </ToggleButtonGroup>
          </Box>

          <TextField
            fullWidth
            multiline
            rows={3}
            label={mode === 'encode' ? t('textToUnicode.textInput') : t('textToUnicode.unicodeInput')}
            placeholder={mode === 'encode' ? 'Hello 😀' : 'U+0048 U+0065 U+006C U+006C U+006F'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            InputProps={{ sx: { fontFamily: 'monospace' } }}
          />

          {/* Encode mode */}
          {mode === 'encode' && encodeResult && encodeResult.length > 0 && (
            <>
              <Divider />

              {/* Summary rows */}
              {[
                { label: 'U+ sequence', value: uPlusString },
                { label: '\\u escape', value: escapeString },
                { label: 'HTML entities', value: htmlEntityString },
              ].map(row => (
                <Box key={row.label} sx={{ position: 'relative' }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    {row.label}
                  </Typography>
                  <TextField
                    fullWidth
                    value={row.value}
                    InputProps={{
                      readOnly: true,
                      sx: { fontFamily: 'monospace', fontSize: '0.8rem', pr: 5 },
                    }}
                    size="small"
                  />
                  <Tooltip title={t('common.copy')}>
                    <IconButton
                      size="small"
                      sx={{ position: 'absolute', bottom: 8, right: 8 }}
                      onClick={() => handleCopy(row.value)}
                    >
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              ))}

              {/* Detail table */}
              <Typography variant="subtitle2" color="text.secondary">
                {t('textToUnicode.charBreakdown')}
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {columns.map(col => (
                        <TableCell key={col} sx={{ fontWeight: 'bold', fontFamily: 'monospace' }}>
                          {colLabels[col]}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {encodeResult.map((row, idx) => (
                      <TableRow key={idx} hover>
                        {columns.map(col => (
                          <TableCell key={col} sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                            {row[col]}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {/* Decode mode */}
          {mode === 'decode' && decodeResult && (
            <>
              <Divider />
              {decodeResult.error ? (
                <Alert severity="error">{t('textToUnicode.invalidInput')}</Alert>
              ) : (
                <Box sx={{ position: 'relative' }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    {t('textToUnicode.textOutput')}
                  </Typography>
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
                      sx={{ position: 'absolute', bottom: 8, right: 8 }}
                      onClick={() => handleCopy(decodeResult.text)}
                    >
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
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

export default TextToUnicode;
