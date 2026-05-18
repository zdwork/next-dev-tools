'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack, Grid
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const MetaTagGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const [form, setForm] = useState({
    title: '',
    description: '',
    author: '',
    keywords: '',
    url: '',
    image: '',
    twitterHandle: '',
  });

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const generatedTags = useMemo(() => {
    const lines = [];
    if (form.title) {
      lines.push(`<title>${form.title}</title>`);
      lines.push(`<meta name="title" content="${form.title}">`);
    }
    if (form.description) lines.push(`<meta name="description" content="${form.description}">`);
    if (form.author) lines.push(`<meta name="author" content="${form.author}">`);
    if (form.keywords) lines.push(`<meta name="keywords" content="${form.keywords}">`);

    if (form.url || form.title || form.description || form.image) {
      lines.push('');
      lines.push('<!-- Open Graph -->');
      lines.push(`<meta property="og:type" content="website">`);
      if (form.url) lines.push(`<meta property="og:url" content="${form.url}">`);
      if (form.title) lines.push(`<meta property="og:title" content="${form.title}">`);
      if (form.description) lines.push(`<meta property="og:description" content="${form.description}">`);
      if (form.image) lines.push(`<meta property="og:image" content="${form.image}">`);
    }

    if (form.twitterHandle || form.title || form.description || form.image) {
      lines.push('');
      lines.push('<!-- Twitter Card -->');
      lines.push(`<meta name="twitter:card" content="summary_large_image">`);
      if (form.twitterHandle) lines.push(`<meta name="twitter:site" content="${form.twitterHandle}">`);
      if (form.title) lines.push(`<meta name="twitter:title" content="${form.title}">`);
      if (form.description) lines.push(`<meta name="twitter:description" content="${form.description}">`);
      if (form.image) lines.push(`<meta name="twitter:image" content="${form.image}">`);
    }

    return lines.join('\n');
  }, [form]);

  const handleCopy = useCallback(() => {
    if (!generatedTags) return;
    navigator.clipboard.writeText(generatedTags)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [generatedTags, t]);

  const fields = [
    { key: 'title', label: t('metaTagGenerator.title') },
    { key: 'description', label: t('metaTagGenerator.description'), multiline: true, rows: 3 },
    { key: 'author', label: t('metaTagGenerator.author') },
    { key: 'keywords', label: t('metaTagGenerator.keywords'), placeholder: 'keyword1, keyword2' },
    { key: 'url', label: t('metaTagGenerator.url'), placeholder: 'https://example.com' },
    { key: 'image', label: t('metaTagGenerator.image'), placeholder: 'https://example.com/og.png' },
    { key: 'twitterHandle', label: t('metaTagGenerator.twitterHandle'), placeholder: '@handle' },
  ];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('metaTagGenerator.title')}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, flex: 1 }}>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>{t('metaTagGenerator.inputSection')}</Typography>
          <Stack spacing={2}>
            {fields.map(({ key, label, multiline, rows, placeholder }) => (
              <TextField
                key={key}
                fullWidth
                label={label}
                value={form[key]}
                onChange={update(key)}
                size="small"
                multiline={multiline}
                rows={rows}
                placeholder={placeholder}
              />
            ))}
          </Stack>
        </Paper>

        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, flex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>{t('metaTagGenerator.output')}</Typography>
            <Button variant="outlined" size="small" startIcon={<ContentCopyIcon />} onClick={handleCopy} disabled={!generatedTags}>
              {t('common.copy')}
            </Button>
          </Box>
          <TextField
            multiline fullWidth
            minRows={18}
            value={generatedTags}
            InputProps={{ readOnly: true, sx: { fontFamily: 'monospace', fontSize: 12 } }}
            placeholder={t('metaTagGenerator.outputPlaceholder')}
          />
        </Paper>
      </Box>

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

export default MetaTagGenerator;
