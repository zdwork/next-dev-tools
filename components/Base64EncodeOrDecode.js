import React, { useState, useRef, useEffect } from 'react';
import {
  Container,
  TextField,
  Button,
  Box,
  Typography,
  Paper,
  Grid,
  IconButton,
  Tooltip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { setCookie, getCookie } from '../utils/cookie';
import Snackbar from '@mui/material/Snackbar';

const Base64EncodeOrDecode = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState(() => {
    // Load mode from cookie; default encode
    const savedMode = getCookie('base64_mode');
    return savedMode || 'encode';
  });
  const inputRef = useRef(null);
  const [copyStatus, setCopyStatus] = useState('');
  const [pasteStatus, setPasteStatus] = useState('');
  const [pasteErrorMsg, setPasteErrorMsg] = useState('');

  useEffect(() => {
    inputRef.current?.focus();
  }, [mode]);

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setInput('');
    setOutput('');
    // Persist mode to cookie
    setCookie('base64_mode', newMode);
  };

  const handleEncode = () => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(input)));
      setOutput(encoded);
    } catch (error) {
      setOutput(t('base64.encodeError'));
    }
  };

  const handleDecode = () => {
    try {
      const decoded = decodeURIComponent(escape(atob(input)));
      setOutput(decoded);
    } catch (error) {
      setOutput(t('base64.decodeError'));
    }
  };

  const handleCopy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(output)
        .then(() => {
          setCopyStatus('success');
          setTimeout(() => setCopyStatus(''), 2000);
        })
        .catch(() => {
          fallbackCopy();
        });
    } else {
      fallbackCopy();
    }
  };

  const fallbackCopy = () => {
    try {
      const textField = document.createElement('textarea');
      textField.value = output;
      document.body.appendChild(textField);
      textField.select();
      document.execCommand('copy');
      document.body.removeChild(textField);
      setCopyStatus('success');
      setTimeout(() => setCopyStatus(''), 2000);
    } catch (e) {
      setCopyStatus('fail');
      setTimeout(() => setCopyStatus(''), 2000);
      alert(t('base64.copyNotSupported'));
    }
  };

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        setInput(text);
        setPasteStatus('success');
        setTimeout(() => setPasteStatus(''), 2000);
      } else {
        throw new Error('Clipboard API not supported');
      }
    } catch (error) {
      setPasteStatus('fail');
      setPasteErrorMsg(t('base64.pasteNotSupported'));
      setTimeout(() => setPasteStatus(''), 2000);
    }
  };

  return (
    <Container maxWidth={isMobile ? 'xs' : 'lg'} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 } }}>
      {isMobile ? (
        // Mobile: title on its own row
        <>
          <Typography variant="h5" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
            {t('base64.title')}
          </Typography>
          <Grid container spacing={2} sx={{ mb: 3 }} justifyContent="center">
            <Grid sx={{ flex: 1, maxWidth: '50%', minWidth: 120 }}>
              <Button
                fullWidth
                size="medium"
                variant={mode === 'encode' ? 'contained' : 'outlined'}
                onClick={() => handleModeChange('encode')}
                sx={{ minWidth: 0 }}
              >
                {t('base64.encode')}
              </Button>
            </Grid>
            <Grid sx={{ flex: 1, maxWidth: '50%', minWidth: 120 }}>
              <Button
                fullWidth
                size="medium"
                variant={mode === 'decode' ? 'contained' : 'outlined'}
                onClick={() => handleModeChange('decode')}
                sx={{ minWidth: 0 }}
              >
                {t('base64.decode')}
              </Button>
            </Grid>
          </Grid>
        </>
      ) : (
        // Desktop: title and mode buttons on one row
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              size="large"
              variant={mode === 'encode' ? 'contained' : 'outlined'}
              onClick={() => handleModeChange('encode')}
              sx={{ minWidth: 120 }}
            >
              {t('base64.encode')}
            </Button>
            <Button
              size="large"
              variant={mode === 'decode' ? 'contained' : 'outlined'}
              onClick={() => handleModeChange('decode')}
              sx={{ minWidth: 120 }}
            >
              {t('base64.decode')}
            </Button>
          </Box>
          <Typography variant="h4" component="h1">
            {t('base64.title')}
          </Typography>
        </Box>
      )}

      <Paper elevation={3} sx={{ p: isMobile ? 1.5 : 3, mb: 3 }}>
        {isMobile ? (
          // Mobile: stacked layout
          <>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                {t('base64.input')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={mode === 'encode' ? t('base64.inputPlaceholderEncode') : t('base64.inputPlaceholderDecode')}
                  variant="outlined"
                  inputRef={inputRef}
                  sx={{
                    '& .MuiInputBase-root': { minHeight: '100px' },
                    '& .MuiOutlinedInput-root': {
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                      },
                    },
                    '& textarea': {
                      wordBreak: 'break-all',
                      overflowWrap: 'break-word',
                      whiteSpace: 'pre-wrap',
                      hyphens: 'none',
                      resize: 'vertical',
                      '&::-webkit-scrollbar': {
                        display: 'none',
                      },
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                    },
                  }}
                />
                <Tooltip title={t('base64.paste') + (pasteStatus === 'success' ? ` | ${t('base64.pasteSuccess')}` : '')}>
                  <IconButton onClick={handlePaste} size="medium" sx={{ alignSelf: 'flex-end' }}>
                    <ContentPasteIcon fontSize="medium" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            <Button
              fullWidth
              variant="contained"
              size="medium"
              onClick={mode === 'encode' ? handleEncode : handleDecode}
              sx={{ mb: 2 }}
            >
              {mode === 'encode' ? t('base64.encode') : t('base64.decode')}
            </Button>

            <Box>
              <Typography variant="subtitle1" gutterBottom>
                {t('base64.output')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  value={output}
                  InputProps={{ 
                    readOnly: true,
                    sx: {
                      cursor: 'text',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(0, 0, 0, 0.23) !important'
                      }
                    }
                  }}
                  variant="outlined"
                  sx={{ 
                    '& .MuiInputBase-root': { 
                      minHeight: '100px',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(0, 0, 0, 0.23) !important'
                      }
                    },
                    '& .MuiOutlinedInput-root': {
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                      },
                    },
                    '& textarea': {
                      wordBreak: 'break-all',
                      overflowWrap: 'break-word',
                      whiteSpace: 'pre-wrap',
                      hyphens: 'none',
                      resize: 'vertical',
                      '&::-webkit-scrollbar': {
                        display: 'none',
                      },
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                    },
                  }}
                />
                <Tooltip title={copyStatus === 'success' ? t('base64.copySuccess') : (copyStatus === 'fail' ? t('base64.copyFail') : t('base64.copy'))}>
                  <IconButton onClick={handleCopy} size="medium" sx={{ alignSelf: 'flex-end' }}>
                    <ContentCopyIcon fontSize="medium" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </>
        ) : (
          // Desktop: left-right layout
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'row', 
            gap: 1,
            alignItems: 'flex-start'
          }}>
            {/* Input area */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" gutterBottom>
                {t('base64.input')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <TextField
                  fullWidth
                  multiline
                  rows={8}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={mode === 'encode' ? t('base64.inputPlaceholderEncode') : t('base64.inputPlaceholderDecode')}
                  variant="outlined"
                  inputRef={inputRef}
                  sx={{
                    '& .MuiInputBase-root': { minHeight: '200px' },
                    '& .MuiOutlinedInput-root': {
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                      },
                    },
                    '& textarea': {
                      wordBreak: 'break-all',
                      overflowWrap: 'break-word',
                      whiteSpace: 'pre-wrap',
                      hyphens: 'none',
                      resize: 'vertical',
                      '&::-webkit-scrollbar': {
                        display: 'none',
                      },
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                    },
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 1 }}>
                  <Tooltip title={t('base64.paste') + (pasteStatus === 'success' ? ` | ${t('base64.pasteSuccess')}` : '')}>
                    <IconButton onClick={handlePaste} size="small">
                      <ContentPasteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Box>

            {/* Center action button */}
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'flex-start',
              alignItems: 'center',
              minWidth: '80px',
              mt: '40px' // Align with subtitle + gutter + TextField top padding
            }}>
              <Button
                variant="contained"
                size="medium"
                onClick={mode === 'encode' ? handleEncode : handleDecode}
                sx={{ 
                  minWidth: 45,
                  width: 45,
                  height: 200,
                  py: 1,
                  fontSize: '1rem',
                  writingMode: 'vertical-rl',
                  textOrientation: 'upright',
                  letterSpacing: '0.1em',
                  lineHeight: 1.2
                }}
              >
                {mode === 'encode' ? t('base64.encode') : t('base64.decode')}
              </Button>
            </Box>

            {/* Output area */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" gutterBottom>
                {t('base64.output')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <TextField
                  fullWidth
                  multiline
                  rows={8}
                  value={output}
                  InputProps={{ 
                    readOnly: true,
                    sx: {
                      cursor: 'text',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(0, 0, 0, 0.23) !important'
                      }
                    }
                  }}
                  variant="outlined"
                  sx={{ 
                    '& .MuiInputBase-root': { 
                      minHeight: '200px',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(0, 0, 0, 0.23) !important'
                      }
                    },
                    '& .MuiOutlinedInput-root': {
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                      },
                    },
                    '& textarea': {
                      wordBreak: 'break-all',
                      overflowWrap: 'break-word',
                      whiteSpace: 'pre-wrap',
                      hyphens: 'none',
                      resize: 'vertical',
                      '&::-webkit-scrollbar': {
                        display: 'none',
                      },
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                    },
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                  <Tooltip title={copyStatus === 'success' ? t('base64.copySuccess') : (copyStatus === 'fail' ? t('base64.copyFail') : t('base64.copy'))}>
                    <IconButton onClick={handleCopy} size="small">
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Paper>
      
      {isMobile && (
        <Snackbar
          open={copyStatus === 'success' || copyStatus === 'fail'}
          autoHideDuration={2000}
          onClose={() => setCopyStatus('')}
          message={copyStatus === 'success' ? (t('base64.copySuccess') || '复制成功') : (t('base64.copyFail') || '复制失败')}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        />
      )}
      {isMobile && (
        <>
          <Snackbar
            open={pasteStatus === 'fail'}
            autoHideDuration={2000}
            onClose={() => setPasteStatus('')}
            message={pasteErrorMsg}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          />
          <Snackbar
            open={pasteStatus === 'success'}
            autoHideDuration={2000}
            onClose={() => setPasteStatus('')}
            message={t('base64.pasteSuccess') || '粘贴成功！'}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          />
        </>
      )}
    </Container>
  );
};

export default Base64EncodeOrDecode;