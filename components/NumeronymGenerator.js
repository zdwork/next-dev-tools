'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Stack, Divider, Chip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function toNumeronym(word) {
  const clean = word.replace(/[^a-zA-Z]/g, '');
  if (clean.length <= 2) return clean;
  const first = clean[0];
  const last = clean[clean.length - 1];
  const middle = clean.length - 2;
  return `${first}${middle}${last}`;
}

const EXAMPLES = [
  { word: 'internationalization', numeronym: 'i18n' },
  { word: 'accessibility', numeronym: 'a11y' },
  { word: 'localization', numeronym: 'l10n' },
  { word: 'Kubernetes', numeronym: 'k8s' },
];

const NumeronymGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [input, setInput] = useState('internationalization\naccessibility\nlocalization\nKubernetes');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const results = useMemo(() => {
    return input
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(word => ({ word, numeronym: toNumeronym(word) }));
  }, [input]);

  const allNumeronyms = results.map(r => r.numeronym).join('\n');

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 1 }}>
        {t('numeronymGenerator.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
        {t('numeronymGenerator.subtitle')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom>
          {t('numeronymGenerator.examples')}:
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {EXAMPLES.map(e => (
            <Chip
              key={e.word}
              label={`${e.word} → ${e.numeronym}`}
              size="small"
              onClick={() => setInput(prev => prev ? prev + '\n' + e.word : e.word)}
            />
          ))}
        </Box>

        <TextField
          label={t('numeronymGenerator.inputLabel')}
          value={input}
          onChange={e => setInput(e.target.value)}
          fullWidth
          multiline
          minRows={4}
          maxRows={15}
          placeholder={t('numeronymGenerator.inputPlaceholder')}
          helperText={t('numeronymGenerator.inputHint')}
        />
      </Paper>

      {results.length > 0 && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              {t('numeronymGenerator.results')}
            </Typography>
            <Tooltip title={t('common.copy')}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<ContentCopyIcon />}
                onClick={() => handleCopy(allNumeronyms)}
              >
                {t('numeronymGenerator.copyAll')}
              </Button>
            </Tooltip>
          </Box>

          <Stack divider={<Divider />}>
            {results.map((r, idx) => (
              <Box
                key={idx}
                sx={{ display: 'flex', alignItems: 'center', py: 1, gap: 1 }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ flex: 1, fontFamily: 'monospace', wordBreak: 'break-all' }}
                >
                  {r.word}
                </Typography>
                <Typography sx={{ mx: 1, color: 'text.disabled' }}>→</Typography>
                <Typography
                  variant="body1"
                  fontWeight={700}
                  sx={{ fontFamily: 'monospace', color: 'primary.main', minWidth: 60 }}
                >
                  {r.numeronym}
                </Typography>
                <Tooltip title={t('common.copy')}>
                  <IconButton size="small" onClick={() => handleCopy(r.numeronym)}>
                    <ContentCopyIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            ))}
          </Stack>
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

export default NumeronymGenerator;
