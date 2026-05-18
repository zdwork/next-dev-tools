'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, IconButton,
  Snackbar, Tooltip, Alert, Stack, Chip, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const GMAIL_DOMAINS = ['gmail.com', 'googlemail.com'];

function normalizeEmail(raw) {
  const email = raw.trim().toLowerCase();
  if (!email) return null;

  const atIdx = email.lastIndexOf('@');
  if (atIdx < 0) return { error: 'Invalid email: missing @' };

  const localPart = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1);

  if (!domain || !localPart) return { error: 'Invalid email format' };

  let normalized = localPart;
  let steps = [];

  steps.push({ label: 'Lowercase', value: email });

  const isGmail = GMAIL_DOMAINS.includes(domain);

  if (isGmail) {
    // Remove + alias
    const plusIdx = normalized.indexOf('+');
    if (plusIdx >= 0) {
      const before = normalized;
      normalized = normalized.slice(0, plusIdx);
      steps.push({ label: 'Remove + alias', value: `${normalized}@${domain}` });
    }
    // Remove dots
    const nodots = normalized.replace(/\./g, '');
    if (nodots !== normalized) {
      normalized = nodots;
      steps.push({ label: 'Remove dots (Gmail)', value: `${normalized}@${domain}` });
    }
  }

  return {
    original: raw.trim(),
    normalized: `${normalized}@${domain}`,
    localPart: normalized,
    domain,
    isGmail,
    steps,
  };
}

const ResultRow = ({ label, value, onCopy, t }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', py: 1 }}>
    <Typography variant="body2" color="text.secondary" sx={{ width: 180, flexShrink: 0 }}>{label}</Typography>
    <Typography sx={{ fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' }}>{value}</Typography>
    <Tooltip title={t('common.copy')}>
      <IconButton size="small" onClick={() => onCopy(value)}>
        <ContentCopyIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  </Box>
);

const EmailNormalizer = () => {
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
    if (!input.trim()) return null;
    return normalizeEmail(input);
  }, [input]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('emailNormalizer.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 3, mb: 3 }}>
        <TextField
          fullWidth
          label={t('emailNormalizer.inputLabel')}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="user.name+alias@gmail.com"
          InputProps={{ sx: { fontFamily: 'monospace' } }}
        />
      </Paper>

      {result && (
        <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 3 }}>
          {result.error ? (
            <Alert severity="error">{result.error}</Alert>
          ) : (
            <Stack spacing={0}>
              <ResultRow label={t('emailNormalizer.original')} value={result.original} onCopy={handleCopy} t={t} />
              <Divider />
              <ResultRow label={t('emailNormalizer.normalized')} value={result.normalized} onCopy={handleCopy} t={t} />
              <Divider />
              <ResultRow label={t('emailNormalizer.localPart')} value={result.localPart} onCopy={handleCopy} t={t} />
              <Divider />
              <ResultRow label={t('emailNormalizer.domain')} value={result.domain} onCopy={handleCopy} t={t} />

              {result.isGmail && (
                <Box sx={{ mt: 1.5 }}>
                  <Chip label="Gmail" color="primary" size="small" />
                </Box>
              )}

              {result.steps.length > 1 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom color="text.secondary">{t('emailNormalizer.steps')}</Typography>
                  <Stack spacing={0.5}>
                    {result.steps.map((step, i) => (
                      <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Chip label={i + 1} size="small" sx={{ width: 28, height: 20, fontSize: 11 }} />
                        <Typography variant="body2" color="text.secondary" sx={{ minWidth: 160 }}>{step.label}:</Typography>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{step.value}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              )}
            </Stack>
          )}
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

export default EmailNormalizer;
