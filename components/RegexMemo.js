'use client';
import React, { useState, useMemo } from 'react';
import {
  Container, Box, Typography, Paper, TextField, IconButton,
  Snackbar, Tooltip, Chip, InputAdornment
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SearchIcon from '@mui/icons-material/Search';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const REGEX_REFERENCE = [
  {
    category: 'Character Classes',
    items: [
      { syntax: '.', desc: 'Any character except newline', example: 'a.c → "abc", "a1c"' },
      { syntax: '\\w', desc: 'Word character [a-zA-Z0-9_]', example: '\\w+ → "hello", "foo_bar"' },
      { syntax: '\\W', desc: 'Non-word character', example: '\\W → " ", "!"' },
      { syntax: '\\d', desc: 'Digit [0-9]', example: '\\d+ → "123"' },
      { syntax: '\\D', desc: 'Non-digit', example: '\\D+ → "abc"' },
      { syntax: '\\s', desc: 'Whitespace (space, tab, newline)', example: '\\s+ → " ", "\\t"' },
      { syntax: '\\S', desc: 'Non-whitespace', example: '\\S+ → "hello"' },
      { syntax: '[abc]', desc: 'Character set — matches a, b, or c', example: '[aeiou] → "a"' },
      { syntax: '[^abc]', desc: 'Negated set — not a, b, or c', example: '[^aeiou] → "b"' },
      { syntax: '[a-z]', desc: 'Range — any lowercase letter', example: '[a-z]+ → "hello"' },
      { syntax: '[A-Z]', desc: 'Range — any uppercase letter', example: '[A-Z]+ → "HELLO"' },
      { syntax: '[0-9]', desc: 'Range — any digit', example: '[0-9]+ → "123"' },
    ],
  },
  {
    category: 'Anchors',
    items: [
      { syntax: '^', desc: 'Start of string (or line with m flag)', example: '^Hello → "Hello world"' },
      { syntax: '$', desc: 'End of string (or line with m flag)', example: 'world$ → "Hello world"' },
      { syntax: '\\b', desc: 'Word boundary', example: '\\bword\\b → "a word here"' },
      { syntax: '\\B', desc: 'Non-word boundary', example: '\\Bord → "word"' },
      { syntax: '\\A', desc: 'Start of string (no multiline)', example: '\\AHello' },
      { syntax: '\\Z', desc: 'End of string', example: 'world\\Z' },
    ],
  },
  {
    category: 'Escaped Characters',
    items: [
      { syntax: '\\.', desc: 'Escaped dot (literal .)', example: '3\\.14 → "3.14"' },
      { syntax: '\\*', desc: 'Escaped asterisk', example: '1\\+1 → "1+1"' },
      { syntax: '\\n', desc: 'Newline', example: 'line1\\nline2' },
      { syntax: '\\t', desc: 'Tab', example: 'col1\\tcol2' },
      { syntax: '\\r', desc: 'Carriage return', example: '\\r\\n' },
      { syntax: '\\0', desc: 'Null character', example: 'abc\\0' },
    ],
  },
  {
    category: 'Groups & Lookahead',
    items: [
      { syntax: '(abc)', desc: 'Capture group', example: '(foo)+ → "foofoo"' },
      { syntax: '(?:abc)', desc: 'Non-capturing group', example: '(?:foo)+ → "foofoo"' },
      { syntax: '(?<name>abc)', desc: 'Named capture group', example: '(?<year>\\d{4})' },
      { syntax: '(?=abc)', desc: 'Positive lookahead', example: '\\w+(?=\\s) → "hello world"' },
      { syntax: '(?!abc)', desc: 'Negative lookahead', example: '\\d+(?!px) → "100em"' },
      { syntax: '(?<=abc)', desc: 'Positive lookbehind', example: '(?<=\\$)\\d+' },
      { syntax: '(?<!abc)', desc: 'Negative lookbehind', example: '(?<!\\$)\\d+' },
      { syntax: 'a|b', desc: 'Alternation — a or b', example: 'cat|dog → "cat" or "dog"' },
    ],
  },
  {
    category: 'Quantifiers',
    items: [
      { syntax: 'a*', desc: 'Zero or more of a', example: 'ab* → "a", "ab", "abbb"' },
      { syntax: 'a+', desc: 'One or more of a', example: 'ab+ → "ab", "abbb"' },
      { syntax: 'a?', desc: 'Zero or one of a', example: 'colou?r → "color", "colour"' },
      { syntax: 'a{3}', desc: 'Exactly 3 of a', example: 'a{3} → "aaa"' },
      { syntax: 'a{3,}', desc: '3 or more of a', example: 'a{3,} → "aaa", "aaaa"' },
      { syntax: 'a{3,6}', desc: 'Between 3 and 6 of a', example: 'a{3,6} → "aaa"…"aaaaaa"' },
      { syntax: 'a*?', desc: 'Lazy — as few as possible', example: '<.+?> → first tag only' },
      { syntax: 'a+?', desc: 'Lazy one or more', example: 'a+? → single "a"' },
    ],
  },
  {
    category: 'Flags',
    items: [
      { syntax: 'g', desc: 'Global — find all matches', example: '/ab/g → all "ab"' },
      { syntax: 'i', desc: 'Case-insensitive', example: '/hello/i → "Hello", "HELLO"' },
      { syntax: 'm', desc: 'Multiline — ^ and $ match line start/end', example: '/^word/m' },
      { syntax: 's', desc: 'Dotall — . matches newline too', example: '/a.b/s → "a\\nb"' },
      { syntax: 'u', desc: 'Unicode — treat pattern as Unicode', example: '/\\u{1F600}/u' },
      { syntax: 'y', desc: 'Sticky — match at lastIndex only', example: '/ab/y' },
    ],
  },
];

const RegexMemo = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [search, setSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return REGEX_REFERENCE;
    return REGEX_REFERENCE.map(cat => ({
      ...cat,
      items: cat.items.filter(
        item => item.syntax.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.example.toLowerCase().includes(q)
      ),
    })).filter(cat => cat.items.length > 0);
  }, [search]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('regexMemo.title')}
      </Typography>

      <TextField
        fullWidth
        placeholder={t('regexMemo.searchPlaceholder')}
        value={search}
        onChange={e => setSearch(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      {filtered.map(cat => (
        <Paper key={cat.category} elevation={2} sx={{ mb: 2, overflow: 'hidden' }}>
          <Box sx={{ px: 2, py: 1, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip label={cat.category} size="small" color="secondary" />
            <Typography variant="body2" color="text.secondary">{cat.items.length} items</Typography>
          </Box>
          {cat.items.map((item, idx) => (
            <Box
              key={idx}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                px: 2,
                py: 1.2,
                borderTop: idx > 0 ? '1px solid' : 'none',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'action.hover' },
                gap: 1,
                flexWrap: isMobile ? 'wrap' : 'nowrap',
              }}
            >
              <Box sx={{ minWidth: isMobile ? '100%' : 120, flexShrink: 0 }}>
                <Typography
                  component="code"
                  sx={{
                    fontFamily: 'monospace',
                    fontSize: 14,
                    fontWeight: 700,
                    bgcolor: 'action.selected',
                    px: 0.8,
                    py: 0.3,
                    borderRadius: 1,
                    display: 'inline-block',
                  }}
                >
                  {item.syntax}
                </Typography>
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2">{item.desc}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', mt: 0.3, display: 'block' }}>
                  e.g. {item.example}
                </Typography>
              </Box>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(item.syntax)}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          ))}
        </Paper>
      ))}

      {filtered.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography color="text.secondary">{t('regexMemo.noResults')}</Typography>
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

export default RegexMemo;
