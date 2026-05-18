'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField,
  IconButton, Snackbar, Tooltip, Divider, Chip, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const NATO_ALPHABET = {
  A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo',
  F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliet',
  K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar',
  P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango',
  U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee',
  Z: 'Zulu',
  '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Three', '4': 'Four',
  '5': 'Five', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Nine',
  ' ': 'Space',
  '.': 'Dot', ',': 'Comma', '!': 'Exclamation', '?': 'Question',
  '-': 'Dash', '/': 'Slash', '@': 'At',
};

const TextToNatoAlphabet = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('Hello World');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const items = useMemo(() => {
    return Array.from(input).map(char => {
      const upper = char.toUpperCase();
      const nato = NATO_ALPHABET[upper] || `[${char}]`;
      return { char, nato };
    });
  }, [input]);

  const spokenText = useMemo(() => {
    return items.map(i => i.nato).join(' ');
  }, [items]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('textToNatoAlphabet.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <TextField
          fullWidth
          label={t('textToNatoAlphabet.inputLabel')}
          placeholder={t('textToNatoAlphabet.inputPlaceholder')}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          size="medium"
        />
      </Paper>

      {input && (
        <>
          {/* Spoken phrase */}
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  {t('textToNatoAlphabet.spokenPhrase')}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, letterSpacing: 0.5 }}>
                  {spokenText}
                </Typography>
              </Box>
              <Tooltip title={t('common.copy')}>
                <IconButton onClick={() => handleCopy(spokenText)}>
                  <ContentCopyIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Paper>

          {/* Character breakdown */}
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {t('textToNatoAlphabet.breakdown')}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
              {items.map((item, idx) => (
                <Box
                  key={idx}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    px: 1.5,
                    py: 1,
                    textAlign: 'center',
                    minWidth: 72,
                    bgcolor: 'background.paper',
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ fontFamily: 'monospace', color: 'primary.main', lineHeight: 1 }}
                  >
                    {item.char === ' ' ? '·' : item.char}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                    {item.nato}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* Reference table */}
          <Paper elevation={1} sx={{ p: isMobile ? 2 : 3, mt: 3, bgcolor: 'action.hover' }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {t('textToNatoAlphabet.reference')}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
              {Object.entries(NATO_ALPHABET).slice(0, 26).map(([char, word]) => (
                <Chip
                  key={char}
                  label={`${char} = ${word}`}
                  size="small"
                  variant="outlined"
                  sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                />
              ))}
            </Box>
          </Paper>
        </>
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

export default TextToNatoAlphabet;
