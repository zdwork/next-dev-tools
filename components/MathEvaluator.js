'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Chip, Divider, Stack
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { evaluate } from 'mathjs';

const MathEvaluator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = useCallback((text) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const handleEvaluate = useCallback(() => {
    if (!expression.trim()) return;
    try {
      const res = evaluate(expression.trim());
      const resultStr = typeof res === 'object' ? res.toString() : String(res);
      setResult(resultStr);
      setError('');
      setHistory(prev => {
        const newEntry = { expression: expression.trim(), result: resultStr };
        const updated = [newEntry, ...prev.filter(h => h.expression !== expression.trim())];
        return updated.slice(0, 10);
      });
    } catch (e) {
      setError(e.message || t('mathEvaluator.invalidExpression'));
      setResult(null);
    }
  }, [expression, t]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleEvaluate();
  };

  const handleHistoryClick = (item) => {
    setExpression(item.expression);
    setResult(item.result);
    setError('');
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '800px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('mathEvaluator.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            label={t('mathEvaluator.expressionLabel')}
            placeholder={t('mathEvaluator.expressionPlaceholder')}
            value={expression}
            onChange={e => setExpression(e.target.value)}
            onKeyDown={handleKeyDown}
            fullWidth
            error={!!error}
            helperText={error || t('mathEvaluator.expressionHint')}
            InputProps={{ sx: { fontFamily: 'monospace' } }}
          />

          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <Button variant="contained" onClick={handleEvaluate} disabled={!expression.trim()}>
              {t('mathEvaluator.calculate')}
            </Button>
          </Box>

          {result !== null && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
              <Typography variant="subtitle2" sx={{ mr: 1 }}>=</Typography>
              <Typography variant="h6" sx={{ fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' }}>
                {result}
              </Typography>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(result)}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Stack>
      </Paper>

      {history.length > 0 && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              {t('mathEvaluator.history')}
            </Typography>
            <Tooltip title={t('mathEvaluator.clearHistory')}>
              <IconButton size="small" onClick={() => setHistory([])}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
          <Stack spacing={1} divider={<Divider />}>
            {history.map((item, idx) => (
              <Box
                key={idx}
                sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', py: 0.5, '&:hover': { bgcolor: 'action.hover' }, borderRadius: 1, px: 1 }}
                onClick={() => handleHistoryClick(item)}
              >
                <Typography sx={{ fontFamily: 'monospace', flex: 1, color: 'text.secondary', fontSize: 13 }}>
                  {item.expression}
                </Typography>
                <Typography sx={{ fontFamily: 'monospace', fontWeight: 600, color: 'primary.main', fontSize: 13 }}>
                  = {item.result}
                </Typography>
                <Tooltip title={t('common.copy')}>
                  <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleCopy(item.result); }}>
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

export default MathEvaluator;
