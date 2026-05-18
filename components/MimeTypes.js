'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button, Snackbar, Stack,
  Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, IconButton
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SearchIcon from '@mui/icons-material/Search';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const MIME_DATA = [
  { ext: 'html', mime: 'text/html' },
  { ext: 'htm', mime: 'text/html' },
  { ext: 'css', mime: 'text/css' },
  { ext: 'js', mime: 'application/javascript' },
  { ext: 'mjs', mime: 'application/javascript' },
  { ext: 'json', mime: 'application/json' },
  { ext: 'xml', mime: 'application/xml' },
  { ext: 'txt', mime: 'text/plain' },
  { ext: 'csv', mime: 'text/csv' },
  { ext: 'md', mime: 'text/markdown' },
  { ext: 'jpg', mime: 'image/jpeg' },
  { ext: 'jpeg', mime: 'image/jpeg' },
  { ext: 'png', mime: 'image/png' },
  { ext: 'gif', mime: 'image/gif' },
  { ext: 'webp', mime: 'image/webp' },
  { ext: 'svg', mime: 'image/svg+xml' },
  { ext: 'ico', mime: 'image/x-icon' },
  { ext: 'bmp', mime: 'image/bmp' },
  { ext: 'tiff', mime: 'image/tiff' },
  { ext: 'tif', mime: 'image/tiff' },
  { ext: 'avif', mime: 'image/avif' },
  { ext: 'mp4', mime: 'video/mp4' },
  { ext: 'webm', mime: 'video/webm' },
  { ext: 'avi', mime: 'video/x-msvideo' },
  { ext: 'mov', mime: 'video/quicktime' },
  { ext: 'mkv', mime: 'video/x-matroska' },
  { ext: 'mp3', mime: 'audio/mpeg' },
  { ext: 'wav', mime: 'audio/wav' },
  { ext: 'ogg', mime: 'audio/ogg' },
  { ext: 'flac', mime: 'audio/flac' },
  { ext: 'aac', mime: 'audio/aac' },
  { ext: 'm4a', mime: 'audio/mp4' },
  { ext: 'pdf', mime: 'application/pdf' },
  { ext: 'doc', mime: 'application/msword' },
  { ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  { ext: 'xls', mime: 'application/vnd.ms-excel' },
  { ext: 'xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  { ext: 'ppt', mime: 'application/vnd.ms-powerpoint' },
  { ext: 'pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
  { ext: 'zip', mime: 'application/zip' },
  { ext: 'gz', mime: 'application/gzip' },
  { ext: 'tar', mime: 'application/x-tar' },
  { ext: '7z', mime: 'application/x-7z-compressed' },
  { ext: 'rar', mime: 'application/vnd.rar' },
  { ext: 'woff', mime: 'font/woff' },
  { ext: 'woff2', mime: 'font/woff2' },
  { ext: 'ttf', mime: 'font/ttf' },
  { ext: 'otf', mime: 'font/otf' },
  { ext: 'eot', mime: 'application/vnd.ms-fontobject' },
  { ext: 'ts', mime: 'video/mp2t' },
  { ext: 'tsx', mime: 'text/tsx' },
  { ext: 'jsx', mime: 'text/jsx' },
  { ext: 'yaml', mime: 'application/yaml' },
  { ext: 'yml', mime: 'application/yaml' },
  { ext: 'toml', mime: 'application/toml' },
  { ext: 'sh', mime: 'application/x-sh' },
  { ext: 'py', mime: 'text/x-python' },
  { ext: 'rb', mime: 'application/x-ruby' },
  { ext: 'php', mime: 'application/x-httpd-php' },
  { ext: 'java', mime: 'text/x-java-source' },
  { ext: 'c', mime: 'text/x-csrc' },
  { ext: 'cpp', mime: 'text/x-c++src' },
  { ext: 'go', mime: 'text/x-go' },
  { ext: 'rs', mime: 'text/x-rust' },
  { ext: 'wasm', mime: 'application/wasm' },
  { ext: 'apk', mime: 'application/vnd.android.package-archive' },
  { ext: 'ipa', mime: 'application/octet-stream' },
  { ext: 'exe', mime: 'application/x-msdownload' },
  { ext: 'dmg', mime: 'application/x-apple-diskimage' },
  { ext: 'torrent', mime: 'application/x-bittorrent' },
  { ext: 'sqlite', mime: 'application/vnd.sqlite3' },
  { ext: 'geojson', mime: 'application/geo+json' },
  { ext: 'ics', mime: 'text/calendar' },
  { ext: 'vcf', mime: 'text/vcard' },
  { ext: 'epub', mime: 'application/epub+zip' },
];

const EXT_TO_MIME = {};
const MIME_TO_EXTS = {};
MIME_DATA.forEach(({ ext, mime }) => {
  EXT_TO_MIME[ext] = mime;
  if (!MIME_TO_EXTS[mime]) MIME_TO_EXTS[mime] = [];
  MIME_TO_EXTS[mime].push(ext);
});

const MimeTypes = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tab, setTab] = useState(0);
  const [extInput, setExtInput] = useState('');
  const [mimeInput, setMimeInput] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const extResult = useMemo(() => {
    const key = extInput.replace(/^\./, '').toLowerCase().trim();
    return key ? EXT_TO_MIME[key] || null : null;
  }, [extInput]);

  const mimeResult = useMemo(() => {
    const key = mimeInput.toLowerCase().trim();
    return key ? MIME_TO_EXTS[key] || null : null;
  }, [mimeInput]);

  const filteredData = useMemo(() => {
    const q = tableSearch.toLowerCase();
    return MIME_DATA.filter(({ ext, mime }) => ext.includes(q) || mime.includes(q));
  }, [tableSearch]);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('mimeTypes.title')}
      </Typography>

      <Paper elevation={2} sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} centered>
          <Tab label={t('mimeTypes.extToMime')} />
          <Tab label={t('mimeTypes.mimeToExt')} />
          <Tab label={t('mimeTypes.allTypes')} />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label={t('mimeTypes.extension')}
              value={extInput}
              onChange={e => setExtInput(e.target.value)}
              placeholder=".jpg"
              size="small"
              InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
            />
            {extInput && (
              extResult ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip label={extInput.replace(/^\./, '')} size="small" />
                  <Typography>→</Typography>
                  <Typography sx={{ fontFamily: 'monospace' }}>{extResult}</Typography>
                  <IconButton size="small" onClick={() => handleCopy(extResult)}>
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Box>
              ) : (
                <Typography color="text.secondary">{t('mimeTypes.notFound')}</Typography>
              )
            )}
          </Stack>
        </Paper>
      )}

      {tab === 1 && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label={t('mimeTypes.mimeType')}
              value={mimeInput}
              onChange={e => setMimeInput(e.target.value)}
              placeholder="image/jpeg"
              size="small"
              InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
            />
            {mimeInput && (
              mimeResult ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography sx={{ fontFamily: 'monospace' }}>{mimeInput}</Typography>
                  <Typography>→</Typography>
                  {mimeResult.map(ext => (
                    <Chip
                      key={ext}
                      label={`.${ext}`}
                      size="small"
                      onClick={() => handleCopy(`.${ext}`)}
                      clickable
                    />
                  ))}
                </Box>
              ) : (
                <Typography color="text.secondary">{t('mimeTypes.notFound')}</Typography>
              )
            )}
          </Stack>
        </Paper>
      )}

      {tab === 2 && (
        <Paper elevation={2} sx={{ p: isMobile ? 2 : 3 }}>
          <TextField
            fullWidth
            label={t('mimeTypes.search')}
            value={tableSearch}
            onChange={e => setTableSearch(e.target.value)}
            size="small"
            sx={{ mb: 2 }}
            InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
          />
          <TableContainer sx={{ maxHeight: 500 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('mimeTypes.extension')}</TableCell>
                  <TableCell>{t('mimeTypes.mimeType')}</TableCell>
                  <TableCell width={50}></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredData.map(({ ext, mime }) => (
                  <TableRow key={ext}>
                    <TableCell sx={{ fontFamily: 'monospace' }}>.{ext}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{mime}</TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => handleCopy(mime)}>
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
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

export default MimeTypes;
