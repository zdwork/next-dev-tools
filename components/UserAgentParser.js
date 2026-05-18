'use client';
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack, IconButton
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const InfoRow = ({ label, value, onCopy }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, py: 0.5 }}>
    <Typography variant="body2" sx={{ minWidth: 120, color: 'text.secondary', fontWeight: 500, flexShrink: 0 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' }}>
      {value || '-'}
    </Typography>
    {value && (
      <IconButton size="small" onClick={() => onCopy(value)} sx={{ flexShrink: 0 }}>
        <ContentCopyIcon fontSize="small" />
      </IconButton>
    )}
  </Box>
);

const UserAgentParser = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [ua, setUa] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setUa(navigator.userAgent);
    }
  }, []);

  const result = useMemo(() => {
    if (!ua) return null;
    try {
      const UAParser = require('ua-parser-js');
      const parser = new UAParser(ua);
      return parser.getResult();
    } catch {
      return null;
    }
  }, [ua]);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const sections = result ? [
    {
      title: t('userAgentParser.browser'),
      rows: [
        { label: t('userAgentParser.name'), value: result.browser?.name },
        { label: t('userAgentParser.version'), value: result.browser?.version },
        { label: t('userAgentParser.major'), value: result.browser?.major },
      ],
    },
    {
      title: t('userAgentParser.os'),
      rows: [
        { label: t('userAgentParser.name'), value: result.os?.name },
        { label: t('userAgentParser.version'), value: result.os?.version },
      ],
    },
    {
      title: t('userAgentParser.device'),
      rows: [
        { label: t('userAgentParser.type'), value: result.device?.type },
        { label: t('userAgentParser.vendor'), value: result.device?.vendor },
        { label: t('userAgentParser.model'), value: result.device?.model },
      ],
    },
    {
      title: t('userAgentParser.engine'),
      rows: [
        { label: t('userAgentParser.name'), value: result.engine?.name },
        { label: t('userAgentParser.version'), value: result.engine?.version },
      ],
    },
  ] : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('userAgentParser.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
          <TextField
            fullWidth
            label={t('userAgentParser.userAgent')}
            value={ua}
            onChange={e => setUa(e.target.value)}
            multiline
            maxRows={3}
            slotProps={{ htmlInput: { style: { fontFamily: 'monospace', fontSize: 13 } } }}
          />
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => setUa(navigator.userAgent)}
            sx={{ whiteSpace: 'nowrap', mt: 1 }}
          >
            {t('userAgentParser.reset')}
          </Button>
        </Box>
      </Paper>

      {result && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          {sections.map(section => (
            <Paper key={section.title} elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>{section.title}</Typography>
              {section.rows.map(row => (
                <InfoRow key={row.label} label={row.label} value={row.value} onCopy={handleCopy} />
              ))}
            </Paper>
          ))}
        </Box>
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

export default UserAgentParser;
