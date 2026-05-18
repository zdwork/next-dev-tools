'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack, Alert
} from '@mui/material';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

function formatJson(str) {
  try {
    return JSON.stringify(JSON.parse(str), null, 2);
  } catch {
    return str;
  }
}

const JsonDiff = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [diffResult, setDiffResult] = useState(null);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCompare = useCallback(() => {
    setError('');
    setDiffResult(null);

    if (!left.trim() && !right.trim()) return;

    try {
      const leftFormatted = formatJson(left || '{}');
      const rightFormatted = formatJson(right || '{}');
      setDiffResult({ left: leftFormatted, right: rightFormatted });
    } catch (e) {
      setError(t('jsonDiff.parseError'));
    }
  }, [left, right, t]);

  const isDarkMode = theme.palette.mode === 'dark';

  const renderDiff = () => {
    if (!diffResult) return null;

    const leftLines = diffResult.left.split('\n');
    const rightLines = diffResult.right.split('\n');
    const maxLen = Math.max(leftLines.length, rightLines.length);

    const rows = [];
    for (let i = 0; i < maxLen; i++) {
      const l = leftLines[i] ?? '';
      const r = rightLines[i] ?? '';
      const changed = l !== r;
      rows.push({ l, r, changed, i });
    }

    const lineStyle = (changed, side) => ({
      fontFamily: 'monospace',
      fontSize: 12,
      px: 1,
      py: 0.25,
      whiteSpace: 'pre',
      background: changed
        ? side === 'left'
          ? isDarkMode ? 'rgba(255,100,100,0.15)' : '#ffeef0'
          : isDarkMode ? 'rgba(100,200,100,0.15)' : '#e6ffed'
        : 'transparent',
      minHeight: 20,
      display: 'block',
      wordBreak: 'break-all',
    });

    return (
      <Box sx={{ display: 'flex', border: `1px solid ${theme.palette.divider}`, borderRadius: 1, overflow: 'hidden' }}>
        <Box sx={{ flex: 1, overflow: 'auto', borderRight: `1px solid ${theme.palette.divider}` }}>
          <Box sx={{ px: 1, py: 0.5, bgcolor: theme.palette.action.hover }}>
            <Typography variant="caption" fontWeight={600}>{t('jsonDiff.left')}</Typography>
          </Box>
          {rows.map(({ l, changed, i }) => (
            <Box key={i} component="span" sx={lineStyle(changed, 'left')}>{l || ' '}</Box>
          ))}
        </Box>
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          <Box sx={{ px: 1, py: 0.5, bgcolor: theme.palette.action.hover }}>
            <Typography variant="caption" fontWeight={600}>{t('jsonDiff.right')}</Typography>
          </Box>
          {rows.map(({ r, changed, i }) => (
            <Box key={i} component="span" sx={lineStyle(changed, 'right')}>{r || ' '}</Box>
          ))}
        </Box>
      </Box>
    );
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '1100px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('jsonDiff.title')}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, mb: 2 }}>
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 2 : 3 }}>
          <Typography variant="subtitle2" gutterBottom color="text.secondary">{t('jsonDiff.leftJson')}</Typography>
          <TextField
            fullWidth multiline minRows={10} maxRows={20}
            value={left}
            onChange={e => { setLeft(e.target.value); setDiffResult(null); }}
            placeholder='{ "key": "value" }'
            slotProps={{ htmlInput: { style: { fontFamily: 'monospace', fontSize: 13 } } }}
          />
        </Paper>
        <Paper elevation={2} sx={{ flex: 1, p: isMobile ? 2 : 3 }}>
          <Typography variant="subtitle2" gutterBottom color="text.secondary">{t('jsonDiff.rightJson')}</Typography>
          <TextField
            fullWidth multiline minRows={10} maxRows={20}
            value={right}
            onChange={e => { setRight(e.target.value); setDiffResult(null); }}
            placeholder='{ "key": "value2" }'
            slotProps={{ htmlInput: { style: { fontFamily: 'monospace', fontSize: 13 } } }}
          />
        </Paper>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<CompareArrowsIcon />}
          onClick={handleCompare}
          size="large"
        >
          {t('jsonDiff.compare')}
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {diffResult && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('jsonDiff.result')}</Typography>
          {renderDiff()}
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

export default JsonDiff;
