'use client';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Container, Box, Typography, Paper, Button, Snackbar, Stack, Divider,
  IconButton, Tooltip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import LinkIcon from '@mui/icons-material/Link';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const ToolbarButton = ({ title, icon, command, value }) => {
  const handleClick = (e) => {
    e.preventDefault();
    if (command === 'createLink') {
      const url = prompt('Enter URL:');
      if (url) document.execCommand(command, false, url);
    } else {
      document.execCommand(command, false, value);
    }
  };
  return (
    <Tooltip title={title}>
      <IconButton size="small" onMouseDown={handleClick}>{icon}</IconButton>
    </Tooltip>
  );
};

const HtmlWysiwygEditor = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const editorRef = useRef(null);
  const [htmlSource, setHtmlSource] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      setHtmlSource(editorRef.current.innerHTML);
    }
  }, []);

  const handleCopy = useCallback(() => {
    if (!htmlSource) return;
    navigator.clipboard.writeText(htmlSource)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [htmlSource, t]);

  const toolbarItems = [
    { title: 'Bold', icon: <FormatBoldIcon fontSize="small" />, command: 'bold' },
    { title: 'Italic', icon: <FormatItalicIcon fontSize="small" />, command: 'italic' },
    { title: 'Underline', icon: <FormatUnderlinedIcon fontSize="small" />, command: 'underline' },
    { title: 'Strikethrough', icon: <StrikethroughSIcon fontSize="small" />, command: 'strikeThrough' },
    null,
    { title: 'H1', icon: <Typography variant="caption" fontWeight={700}>H1</Typography>, command: 'formatBlock', value: 'h1' },
    { title: 'H2', icon: <Typography variant="caption" fontWeight={700}>H2</Typography>, command: 'formatBlock', value: 'h2' },
    { title: 'H3', icon: <Typography variant="caption" fontWeight={700}>H3</Typography>, command: 'formatBlock', value: 'h3' },
    null,
    { title: 'Bullet List', icon: <FormatListBulletedIcon fontSize="small" />, command: 'insertUnorderedList' },
    { title: 'Numbered List', icon: <FormatListNumberedIcon fontSize="small" />, command: 'insertOrderedList' },
    { title: 'Link', icon: <LinkIcon fontSize="small" />, command: 'createLink' },
  ];

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '1100px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('htmlWysiwygEditor.title')}
      </Typography>

      <Paper elevation={2} sx={{ mb: 0 }}>
        <Box sx={{
          display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5, p: 1,
          borderBottom: `1px solid ${theme.palette.divider}`
        }}>
          {toolbarItems.map((item, i) =>
            item === null
              ? <Divider key={i} orientation="vertical" flexItem sx={{ mx: 0.5 }} />
              : <ToolbarButton key={item.command + i} {...item} />
          )}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: 400 }}>
          <Box
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            sx={{
              flex: 1,
              p: 2,
              outline: 'none',
              minHeight: 400,
              borderRight: { md: `1px solid ${theme.palette.divider}` },
              borderBottom: { xs: `1px solid ${theme.palette.divider}`, md: 'none' },
              '& h1': { fontSize: '2em', fontWeight: 700, margin: '0.67em 0' },
              '& h2': { fontSize: '1.5em', fontWeight: 600, margin: '0.75em 0' },
              '& h3': { fontSize: '1.17em', fontWeight: 600, margin: '0.83em 0' },
              '& ul, & ol': { paddingLeft: '2em' },
              '& a': { color: theme.palette.primary.main },
            }}
            data-placeholder={t('htmlWysiwygEditor.editorPlaceholder')}
          />
          <Box sx={{ flex: 1, p: 2, bgcolor: theme.palette.mode === 'dark' ? '#1a1a1a' : '#f5f5f5' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>HTML</Typography>
              <Button size="small" variant="outlined" startIcon={<ContentCopyIcon />} onClick={handleCopy} disabled={!htmlSource}>
                {t('common.copy')}
              </Button>
            </Box>
            <Box
              component="pre"
              sx={{
                fontFamily: 'monospace',
                fontSize: 12,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                m: 0,
                color: 'text.primary',
                minHeight: 360,
              }}
            >
              {htmlSource || <Typography component="span" color="text.disabled" fontSize={12}>{t('htmlWysiwygEditor.htmlPlaceholder')}</Typography>}
            </Box>
          </Box>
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

export default HtmlWysiwygEditor;
