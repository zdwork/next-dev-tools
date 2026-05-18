'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, IconButton,
  Snackbar, Tooltip, Slider, Chip, Divider, CircularProgress, Alert, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import bcrypt from 'bcryptjs';

const Bcrypt = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const [hashInput, setHashInput] = useState('');
  const [cost, setCost] = useState(10);
  const [hashResult, setHashResult] = useState('');
  const [hashLoading, setHashLoading] = useState(false);

  const [compareText, setCompareText] = useState('');
  const [compareHash, setCompareHash] = useState('');
  const [compareResult, setCompareResult] = useState(null);
  const [compareLoading, setCompareLoading] = useState(false);

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleHash = useCallback(async () => {
    if (!hashInput) return;
    setHashLoading(true);
    setHashResult('');
    try {
      const result = await bcrypt.hash(hashInput, cost);
      setHashResult(result);
    } catch {
      setHashResult('Error');
    } finally {
      setHashLoading(false);
    }
  }, [hashInput, cost]);

  const handleCompare = useCallback(async () => {
    if (!compareText || !compareHash) return;
    setCompareLoading(true);
    setCompareResult(null);
    try {
      const match = await bcrypt.compare(compareText, compareHash);
      setCompareResult(match);
    } catch {
      setCompareResult(false);
    } finally {
      setCompareLoading(false);
    }
  }, [compareText, compareHash]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('bcrypt.title')}
      </Typography>

      {/* Hash Section */}
      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>{t('bcrypt.hashSection')}</Typography>
        <Stack spacing={2}>
          <TextField
            label={t('bcrypt.inputText')}
            fullWidth
            value={hashInput}
            onChange={e => setHashInput(e.target.value)}
            type="password"
            autoComplete="off"
          />
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              {t('bcrypt.costRounds')}: {cost}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Slider
                min={1}
                max={20}
                value={cost}
                onChange={(_, v) => setCost(v)}
                valueLabelDisplay="auto"
                marks={[{ value: 1, label: '1' }, { value: 10, label: '10' }, { value: 20, label: '20' }]}
                sx={{ flex: 1 }}
              />
              <TextField
                type="number"
                size="small"
                value={cost}
                onChange={e => setCost(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                slotProps={{ htmlInput: { min: 1, max: 20 } }}
                sx={{ width: 70 }}
              />
            </Box>
          </Box>
          <Button
            variant="contained"
            onClick={handleHash}
            disabled={!hashInput || hashLoading}
            startIcon={hashLoading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            {hashLoading ? t('bcrypt.hashing') : t('bcrypt.hashButton')}
          </Button>
          {hashResult && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                value={hashResult}
                size="small"
                fullWidth
                InputProps={{
                  readOnly: true,
                  sx: { fontFamily: 'monospace', fontSize: 13 },
                }}
                label={t('bcrypt.hashResult')}
              />
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(hashResult)}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Stack>
      </Paper>

      <Divider sx={{ my: 2 }} />

      {/* Compare Section */}
      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <Typography variant="h6" gutterBottom>{t('bcrypt.compareSection')}</Typography>
        <Stack spacing={2}>
          <TextField
            label={t('bcrypt.plainText')}
            fullWidth
            value={compareText}
            onChange={e => setCompareText(e.target.value)}
            type="password"
            autoComplete="off"
          />
          <TextField
            label={t('bcrypt.hashValue')}
            fullWidth
            value={compareHash}
            onChange={e => setCompareHash(e.target.value)}
            placeholder="$2a$10$..."
          />
          <Button
            variant="contained"
            onClick={handleCompare}
            disabled={!compareText || !compareHash || compareLoading}
            startIcon={compareLoading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            {compareLoading ? t('bcrypt.comparing') : t('bcrypt.compareButton')}
          </Button>
          {compareResult !== null && (
            <Alert severity={compareResult ? 'success' : 'error'}>
              {compareResult ? t('bcrypt.matched') : t('bcrypt.notMatched')}
            </Alert>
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

export default Bcrypt;
