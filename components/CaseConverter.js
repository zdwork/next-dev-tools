'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField,
  IconButton, Snackbar, Tooltip, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

// Split text into words intelligently (handles camelCase, snake_case, kebab-case, etc.)
function splitWords(str) {
  return str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[-_./\\]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function toTitleCase(words) {
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

function toCamelCase(words) {
  return words.map((w, i) =>
    i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
  ).join('');
}

function toPascalCase(words) {
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
}

const CaseConverter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('Hello World Example');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const conversions = useMemo(() => {
    if (!input.trim()) return [];
    const words = splitWords(input);
    if (!words.length) return [];

    return [
      { label: 'UPPER CASE', value: input.toUpperCase() },
      { label: 'lower case', value: input.toLowerCase() },
      { label: 'Title Case', value: toTitleCase(words) },
      { label: 'camelCase', value: toCamelCase(words) },
      { label: 'PascalCase', value: toPascalCase(words) },
      { label: 'snake_case', value: words.map(w => w.toLowerCase()).join('_') },
      { label: 'kebab-case', value: words.map(w => w.toLowerCase()).join('-') },
      { label: 'CONSTANT_CASE', value: words.map(w => w.toUpperCase()).join('_') },
      { label: 'dot.case', value: words.map(w => w.toLowerCase()).join('.') },
      { label: 'path/case', value: words.map(w => w.toLowerCase()).join('/') },
    ];
  }, [input]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('caseConverter.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          fullWidth
          multiline
          rows={3}
          label={t('caseConverter.inputLabel')}
          placeholder={t('caseConverter.inputPlaceholder')}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          size="medium"
        />
      </Paper>

      {conversions.length > 0 && (
        <Paper elevation={2} sx={{ overflow: 'hidden' }}>
          {conversions.map((row, idx) => (
            <Box key={row.label}>
              {idx > 0 && <Divider />}
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: isMobile ? 2 : 3,
                py: 1.5,
                gap: 1,
                flexWrap: isMobile ? 'wrap' : 'nowrap',
              }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ minWidth: 140, fontFamily: 'monospace' }}
                >
                  {row.label}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, justifyContent: 'flex-end', minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{ fontFamily: 'monospace', wordBreak: 'break-all', textAlign: 'right' }}
                  >
                    {row.value}
                  </Typography>
                  <Tooltip title={t('common.copy')}>
                    <IconButton size="small" onClick={() => handleCopy(row.value)} sx={{ flexShrink: 0 }}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Box>
          ))}
        </Paper>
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

export default CaseConverter;
