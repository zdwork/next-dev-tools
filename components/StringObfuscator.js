'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Stack, FormControlLabel, Switch, Divider
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function obfuscate(input, keepStart, keepEnd, maskChar, keepSpaces) {
  if (!input) return '';
  const mask = maskChar || '*';

  if (keepSpaces) {
    return input.split(' ').map(word => {
      if (word.length === 0) return '';
      return obfuscateWord(word, keepStart, keepEnd, mask);
    }).join(' ');
  }
  return obfuscateWord(input, keepStart, keepEnd, mask);
}

function obfuscateWord(word, keepStart, keepEnd, mask) {
  const len = word.length;
  const start = Math.min(keepStart, len);
  const end = Math.min(keepEnd, len - start);
  const maskLen = len - start - end;
  if (maskLen <= 0) return word;
  return word.slice(0, start) + mask.repeat(maskLen) + word.slice(len - end);
}

const StringObfuscator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const [input, setInput] = useState('Hello World');
  const [keepStart, setKeepStart] = useState(2);
  const [keepEnd, setKeepEnd] = useState(1);
  const [maskChar, setMaskChar] = useState('*');
  const [keepSpaces, setKeepSpaces] = useState(true);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const result = useMemo(
    () => obfuscate(input, keepStart, keepEnd, maskChar, keepSpaces),
    [input, keepStart, keepEnd, maskChar, keepSpaces]
  );

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '700px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('stringObfuscator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            label={t('stringObfuscator.inputLabel')}
            value={input}
            onChange={e => setInput(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            maxRows={5}
            placeholder={t('stringObfuscator.inputPlaceholder')}
          />

          <Divider />

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              label={t('stringObfuscator.keepStart')}
              type="number"
              size="small"
              value={keepStart}
              onChange={e => setKeepStart(Math.max(0, parseInt(e.target.value) || 0))}
              slotProps={{ htmlInput: { min: 0 } }}
              sx={{ width: 160 }}
              helperText={t('stringObfuscator.keepStartHint')}
            />
            <TextField
              label={t('stringObfuscator.keepEnd')}
              type="number"
              size="small"
              value={keepEnd}
              onChange={e => setKeepEnd(Math.max(0, parseInt(e.target.value) || 0))}
              slotProps={{ htmlInput: { min: 0 } }}
              sx={{ width: 160 }}
              helperText={t('stringObfuscator.keepEndHint')}
            />
            <TextField
              label={t('stringObfuscator.maskChar')}
              size="small"
              value={maskChar}
              onChange={e => setMaskChar(e.target.value.slice(-1) || '*')}
              sx={{ width: 120 }}
              slotProps={{ htmlInput: { maxLength: 1 } }}
              helperText={t('stringObfuscator.maskCharHint')}
            />
          </Box>

          <FormControlLabel
            control={<Switch checked={keepSpaces} onChange={e => setKeepSpaces(e.target.checked)} />}
            label={t('stringObfuscator.keepSpaces')}
          />
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Typography variant="subtitle2" gutterBottom color="text.secondary">
          {t('stringObfuscator.preview')}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <Typography
            sx={{
              fontFamily: 'monospace',
              fontSize: 16,
              flex: 1,
              wordBreak: 'break-all',
              p: 1.5,
              bgcolor: 'action.hover',
              borderRadius: 1,
              minHeight: 48,
            }}
          >
            {result || <span style={{ opacity: 0.4 }}>—</span>}
          </Typography>
          <Tooltip title={t('common.copy')}>
            <IconButton onClick={() => handleCopy(result)} disabled={!result}>
              <ContentCopyIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {input && (
          <Box sx={{ mt: 1.5, display: 'flex', gap: 2 }}>
            <Typography variant="caption" color="text.secondary">
              {t('stringObfuscator.original')}: {input.length} chars
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('stringObfuscator.result')}: {result.length} chars
            </Typography>
          </Box>
        )}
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

export default StringObfuscator;
