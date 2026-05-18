'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, Select, MenuItem, FormControl, InputLabel,
  Stack, Chip, Alert
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import * as bip39 from 'bip39';

const WORD_COUNTS = [12, 15, 18, 21, 24];

const Bip39Generator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [wordCount, setWordCount] = useState(12);
  const [passphrase, setPassphrase] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [seed, setSeed] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    try {
      const strength = (wordCount / 3) * 32;
      const newMnemonic = bip39.generateMnemonic(strength);
      setMnemonic(newMnemonic);
      const seedBuffer = await bip39.mnemonicToSeed(newMnemonic, passphrase);
      setSeed(Buffer.from(seedBuffer).toString('hex'));
    } catch (err) {
      setSeed('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [wordCount, passphrase]);

  const words = mnemonic ? mnemonic.split(' ') : [];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('bip39Generator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, alignItems: { xs: 'stretch', sm: 'center' } }}>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>{t('bip39Generator.wordCount')}</InputLabel>
              <Select value={wordCount} label={t('bip39Generator.wordCount')} onChange={e => setWordCount(Number(e.target.value))}>
                {WORD_COUNTS.map(n => <MenuItem key={n} value={n}>{n} {t('bip39Generator.words')}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField
              label={t('bip39Generator.passphrase')}
              size="small"
              value={passphrase}
              onChange={e => setPassphrase(e.target.value)}
              type="password"
              autoComplete="off"
              sx={{ flex: 1 }}
              placeholder={t('bip39Generator.passphrasePlaceholder')}
            />
          </Box>
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? t('bip39Generator.generating') : t('bip39Generator.generate')}
          </Button>
        </Stack>
      </Paper>

      {mnemonic && (
        <>
          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={600}>{t('bip39Generator.mnemonic')}</Typography>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(mnemonic)}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {words.map((word, idx) => (
                <Chip
                  key={idx}
                  label={`${idx + 1}. ${word}`}
                  variant="outlined"
                  size={isMobile ? 'small' : 'medium'}
                  sx={{ fontFamily: 'monospace' }}
                />
              ))}
            </Box>
          </Paper>

          <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="subtitle1" fontWeight={600}>{t('bip39Generator.seed')}</Typography>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(seed)}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            <Typography
              variant="body2"
              sx={{
                fontFamily: 'monospace',
                wordBreak: 'break-all',
                fontSize: isMobile ? 11 : 13,
                color: theme.palette.text.secondary,
              }}
            >
              {seed}
            </Typography>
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

export default Bip39Generator;
