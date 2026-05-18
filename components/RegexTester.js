'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, IconButton,
  Snackbar, Tooltip, Alert, FormControlLabel, Checkbox, Chip,
  Stack, Divider, Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const FLAGS = ['g', 'i', 'm', 's', 'u'];

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildHighlighted(text, matches) {
  if (!matches || matches.length === 0) return escapeHtml(text);
  const ranges = [];
  for (const m of matches) {
    if (m.index !== undefined) ranges.push({ start: m.index, end: m.index + m[0].length });
  }
  ranges.sort((a, b) => a.start - b.start);

  let result = '';
  let pos = 0;
  for (const r of ranges) {
    if (r.start < pos) continue;
    result += escapeHtml(text.slice(pos, r.start));
    result += `<mark style="background:#ffe066;border-radius:2px;padding:0 1px">${escapeHtml(text.slice(r.start, r.end))}</mark>`;
    pos = r.end;
  }
  result += escapeHtml(text.slice(pos));
  return result;
}

const RegexTester = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false, u: false });
  const [testStr, setTestStr] = useState('');
  const [replaceStr, setReplaceStr] = useState('');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const toggleFlag = (f) => setFlags(prev => ({ ...prev, [f]: !prev[f] }));

  const flagStr = FLAGS.filter(f => flags[f]).join('');

  const result = useMemo(() => {
    if (!pattern) return { matches: [], error: null, highlighted: escapeHtml(testStr), replaced: '' };
    try {
      const re = new RegExp(pattern, flagStr);
      const matches = [];
      if (flags.g) {
        let m;
        const reCopy = new RegExp(pattern, flagStr);
        while ((m = reCopy.exec(testStr)) !== null) {
          matches.push(m);
          if (m[0].length === 0) { reCopy.lastIndex++; }
        }
      } else {
        const m = re.exec(testStr);
        if (m) matches.push(m);
      }
      const highlighted = buildHighlighted(testStr, matches);
      const replaced = replaceStr !== '' ? testStr.replace(new RegExp(pattern, flagStr), replaceStr) : '';
      return { matches, error: null, highlighted, replaced };
    } catch (e) {
      return { matches: [], error: e.message, highlighted: escapeHtml(testStr), replaced: '' };
    }
  }, [pattern, flagStr, testStr, replaceStr, flags.g]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('regexTester.title')}
      </Typography>

      {/* Regex Input */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2 }}>
        <Stack spacing={1.5}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ fontFamily: 'monospace', fontSize: 20, color: 'text.secondary' }}>/</Typography>
            <TextField
              fullWidth
              size="small"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder={t('regexTester.patternPlaceholder')}
              error={!!result.error}
              InputProps={{ sx: { fontFamily: 'monospace' } }}
            />
            <Typography sx={{ fontFamily: 'monospace', fontSize: 20, color: 'text.secondary' }}>/{flagStr}</Typography>
          </Box>

          {result.error && <Alert severity="error" sx={{ fontSize: 12 }}>{result.error}</Alert>}

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {FLAGS.map(f => (
              <FormControlLabel
                key={f}
                control={<Checkbox size="small" checked={!!flags[f]} onChange={() => toggleFlag(f)} />}
                label={<Typography sx={{ fontFamily: 'monospace', fontWeight: 600 }}>{f}</Typography>}
                sx={{ m: 0 }}
              />
            ))}
          </Box>
        </Stack>
      </Paper>

      {/* Test String */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>{t('regexTester.testString')}</Typography>
        <TextField
          multiline
          minRows={4}
          maxRows={10}
          fullWidth
          value={testStr}
          onChange={e => setTestStr(e.target.value)}
          placeholder={t('regexTester.testStringPlaceholder')}
          InputProps={{ sx: { fontFamily: 'monospace', fontSize: 13 } }}
        />
      </Paper>

      {/* Highlighted Result */}
      {testStr && (
        <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              {t('regexTester.matches')}: <Chip label={result.matches.length} size="small" color={result.matches.length > 0 ? 'success' : 'default'} />
            </Typography>
          </Box>
          <Box
            sx={{
              fontFamily: 'monospace',
              fontSize: 13,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
              p: 1.5,
              bgcolor: 'action.hover',
              borderRadius: 1,
              minHeight: 48,
            }}
            dangerouslySetInnerHTML={{ __html: result.highlighted }}
          />
        </Paper>
      )}

      {/* Match Details */}
      {result.matches.length > 0 && (
        <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 2, overflow: 'auto' }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>{t('regexTester.matchDetails')}</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>{t('regexTester.match')}</TableCell>
                  <TableCell>Index</TableCell>
                  <TableCell>Groups</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {result.matches.slice(0, 50).map((m, i) => (
                  <TableRow key={i}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', maxWidth: 200, wordBreak: 'break-all' }}>{m[0]}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{m.index}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 11 }}>
                      {m.groups ? JSON.stringify(m.groups) : (m.length > 1 ? m.slice(1).join(', ') : '—')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Replace */}
      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>{t('regexTester.replace')}</Typography>
        <TextField
          fullWidth
          size="small"
          value={replaceStr}
          onChange={e => setReplaceStr(e.target.value)}
          placeholder={t('regexTester.replacePlaceholder')}
          InputProps={{ sx: { fontFamily: 'monospace' } }}
          sx={{ mb: 1.5 }}
        />
        {replaceStr !== '' && testStr && pattern && !result.error && (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
              <Typography variant="body2" color="text.secondary">{t('regexTester.replaceResult')}</Typography>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(result.replaced)}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            <Box sx={{ fontFamily: 'monospace', fontSize: 13, whiteSpace: 'pre-wrap', wordBreak: 'break-all', p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
              {result.replaced}
            </Box>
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

export default RegexTester;
