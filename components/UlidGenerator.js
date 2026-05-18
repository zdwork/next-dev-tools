'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { ulid } from 'ulid';

const UlidGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [count, setCount] = useState(5);
  const [output, setOutput] = useState('');

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleGenerate = useCallback(() => {
    const qty = Math.max(1, Math.min(100, Number(count) || 1));
    const results = [];
    for (let i = 0; i < qty; i++) {
      results.push(ulid());
    }
    setOutput(results.join('\n'));
  }, [count]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('ulidGenerator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
          <TextField
            label={t('ulidGenerator.count')}
            type="number"
            size="small"
            value={count}
            onChange={e => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
            slotProps={{ htmlInput: { min: 1, max: 100 } }}
            sx={{ width: { xs: '100%', sm: 140 } }}
          />
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={handleGenerate}
            sx={{ minWidth: 120 }}
          >
            {t('ulidGenerator.generate')}
          </Button>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
        <TextField
          multiline
          minRows={5}
          maxRows={15}
          fullWidth
          value={output}
          InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 14 } }}
          placeholder={t('ulidGenerator.outputPlaceholder')}
        />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
          <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={() => handleCopy(output)} disabled={!output}>
            {t('common.copy')}
          </Button>
        </Box>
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

export default UlidGenerator;
