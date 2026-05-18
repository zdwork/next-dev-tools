'use client';
import React, { useState, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  IconButton, Snackbar, Tooltip, Stack, Alert, LinearProgress, Divider, Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const DEFAULT_ITERATIONS = 100000;

function runBenchmark(code, iterations) {
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(code);
    const start = performance.now();
    for (let i = 0; i < iterations; i++) {
      fn();
    }
    const end = performance.now();
    const totalMs = end - start;
    const avgNs = (totalMs / iterations) * 1e6;
    const opsPerSec = iterations / (totalMs / 1000);
    return { success: true, totalMs, avgNs, opsPerSec };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

const BenchmarkBuilder = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const [snippets, setSnippets] = useState([
    { id: 1, name: 'Test 1', code: 'let x = 0; for(let i=0;i<100;i++) x++;' },
    { id: 2, name: 'Test 2', code: 'let x = 0; let i=0; while(i<100){x++;i++;}' },
  ]);
  const [iterations, setIterations] = useState(DEFAULT_ITERATIONS);
  const [results, setResults] = useState([]);
  const [running, setRunning] = useState(false);
  const [nextId, setNextId] = useState(3);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const addSnippet = () => {
    setSnippets(prev => [...prev, { id: nextId, name: `Test ${nextId}`, code: '' }]);
    setNextId(n => n + 1);
  };

  const removeSnippet = (id) => {
    setSnippets(prev => prev.filter(s => s.id !== id));
  };

  const updateSnippet = (id, field, value) => {
    setSnippets(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleRun = useCallback(() => {
    setRunning(true);
    setResults([]);
    setTimeout(() => {
      const res = snippets.map(s => ({
        id: s.id,
        name: s.name,
        ...runBenchmark(s.code, iterations),
      }));
      const maxOps = Math.max(...res.filter(r => r.success).map(r => r.opsPerSec));
      const withRelative = res.map(r => ({
        ...r,
        relative: r.success ? (r.opsPerSec / maxOps * 100) : 0,
        isFastest: r.success && r.opsPerSec === maxOps,
      }));
      setResults(withRelative);
      setRunning(false);
    }, 50);
  }, [snippets, iterations]);

  const formatOps = (n) => {
    if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
    return n.toFixed(0);
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('benchmarkBuilder.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3 }}>
        <Stack spacing={2}>
          {snippets.map((snippet, idx) => (
            <Box key={snippet.id}>
              <Box sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                <TextField
                  label={t('benchmarkBuilder.name')}
                  size="small"
                  value={snippet.name}
                  onChange={e => updateSnippet(snippet.id, 'name', e.target.value)}
                  sx={{ width: 150 }}
                />
                <Chip label={`#${idx + 1}`} size="small" />
                <Box sx={{ flex: 1 }} />
                <Tooltip title={t('benchmarkBuilder.remove')}>
                  <IconButton size="small" color="error" onClick={() => removeSnippet(snippet.id)} disabled={snippets.length <= 1}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              <TextField
                label={t('benchmarkBuilder.codeLabel')}
                multiline
                minRows={2}
                maxRows={6}
                fullWidth
                value={snippet.code}
                onChange={e => updateSnippet(snippet.id, 'code', e.target.value)}
                InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
                placeholder={t('benchmarkBuilder.codePlaceholder')}
              />
              {idx < snippets.length - 1 && <Divider sx={{ mt: 2 }} />}
            </Box>
          ))}
        </Stack>

        <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="outlined" startIcon={<AddIcon />} onClick={addSnippet}>
            {t('benchmarkBuilder.addSnippet')}
          </Button>
          <TextField
            label={t('benchmarkBuilder.iterations')}
            type="number"
            size="small"
            value={iterations}
            onChange={e => setIterations(Math.max(1, parseInt(e.target.value) || 1))}
            slotProps={{ htmlInput: { min: 1 } }}
            sx={{ width: 160 }}
          />
          <Box sx={{ flex: 1 }} />
          <Button
            variant="contained"
            startIcon={<PlayArrowIcon />}
            onClick={handleRun}
            disabled={running || snippets.some(s => !s.code.trim())}
          >
            {running ? t('benchmarkBuilder.running') : t('benchmarkBuilder.run')}
          </Button>
        </Box>
      </Paper>

      {running && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

      {results.length > 0 && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            {t('benchmarkBuilder.results')}
          </Typography>
          <Stack spacing={1.5} divider={<Divider />}>
            {results.sort((a, b) => (b.opsPerSec || 0) - (a.opsPerSec || 0)).map(r => (
              <Box key={r.id}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography fontWeight={600}>{r.name}</Typography>
                    {r.isFastest && <Chip label={t('benchmarkBuilder.fastest')} size="small" color="success" />}
                  </Box>
                  {r.success ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {formatOps(r.opsPerSec)} ops/s
                      </Typography>
                      <Tooltip title={t('common.copy')}>
                        <IconButton size="small" onClick={() => handleCopy(`${r.name}: ${formatOps(r.opsPerSec)} ops/s`)}>
                          <ContentCopyIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  ) : (
                    <Chip label={t('benchmarkBuilder.error')} size="small" color="error" />
                  )}
                </Box>
                {r.success ? (
                  <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">
                        avg {r.avgNs.toFixed(2)} ns/op · {r.totalMs.toFixed(1)} ms total
                      </Typography>
                      <Typography variant="caption" color="text.secondary">{r.relative.toFixed(1)}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={r.relative} sx={{ height: 6, borderRadius: 3 }} />
                  </>
                ) : (
                  <Alert severity="error" sx={{ mt: 0.5 }}>{r.error}</Alert>
                )}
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

export default BenchmarkBuilder;
