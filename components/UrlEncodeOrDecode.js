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
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Radio,
  RadioGroup,
  Checkbox
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { setCookie, getCookie } from '../utils/cookie';
import Snackbar from '@mui/material/Snackbar';

const UrlEncodeOrDecode = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState(() => {
    // Load mode from cookie; default encode
    const savedMode = getCookie('urlEncoder_mode');
    return savedMode || 'encode';
  });
  const [charset, setCharset] = useState('UTF-8');
  const [newlineType, setNewlineType] = useState('LF');
  const [lineProcessMode, setLineProcessMode] = useState('normal'); // 'normal', 'each', 'chunks'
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
    setCookie('urlEncoder_mode', newMode);
    // Reset line options when switching mode
    setLineProcessMode('normal');
  };

  const normalizeNewlines = (text, targetNewline) => {
    let normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    switch (targetNewline) {
      case 'CRLF':
        return normalized.replace(/\n/g, '\r\n');
      case 'CR':
        return normalized.replace(/\n/g, '\r');
      case 'LF':
      default:
        return normalized;
    }
  };

  const splitIntoChunksOf76 = (text) => {
    const chunks = [];
    for (let i = 0; i < text.length; i += 76) {
      chunks.push(text.substring(i, i + 76));
    }
    return chunks.join('\n');
  };

  const handleEncode = () => {
    try {
      let result = '';
      let processedInput = normalizeNewlines(input, newlineType);

      if (lineProcessMode === 'each') {
        const lines = processedInput.split(/\r\n|\r|\n/);
        const encodedLines = lines.map(line => {
          if (line.trim() === '') return line;
          return encodeURIComponent(line);
        });
        result = encodedLines.join('\n');
      } else if (lineProcessMode === 'chunks') {
        result = encodeURIComponent(processedInput);
        result = splitIntoChunksOf76(result);
      } else {
        result = encodeURIComponent(processedInput);
      }

      setOutput(result);
    } catch (error) {
      setOutput(t('urlEncoder.encodeError'));
    }
  };

  const handleDecode = () => {
    try {
      let result = '';
      let processedInput = input;

      if (lineProcessMode === 'each') {
        // Decode each line separately (multiple entries)
        const lines = processedInput.split(/\r\n|\r|\n/);
        const decodedLines = lines.map(line => {
          if (line.trim() === '') return line;
          try {
            return decodeURIComponent(line);
          } catch (e) {
            return line;
          }
        });
        result = decodedLines.join('\n');
        result = normalizeNewlines(result, newlineType);
      } else {
        // Normal decode: single string, single-line output
        // Strip newlines, then decode
        processedInput = processedInput.replace(/\r\n|\r|\n/g, '');
        result = decodeURIComponent(processedInput);
      }

      setOutput(result);
    } catch (error) {
      setOutput(t('urlEncoder.decodeError'));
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
      alert(t('urlEncoder.copyNotSupported'));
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
      setPasteErrorMsg(t('urlEncoder.pasteNotSupported'));
      setTimeout(() => setPasteStatus(''), 2000);
    }
  };

  return (
    <Container maxWidth={isMobile ? 'xs' : 'lg'} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 } }}>
      {isMobile ? (
        // Mobile: title on its own row
        <>
          <Typography variant="h5" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
            {t('urlEncoder.title')}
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
                {t('urlEncoder.encode')}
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
                {t('urlEncoder.decode')}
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
              {t('urlEncoder.encode')}
            </Button>
            <Button
              size="large"
              variant={mode === 'decode' ? 'contained' : 'outlined'}
              onClick={() => handleModeChange('decode')}
              sx={{ minWidth: 120 }}
            >
              {t('urlEncoder.decode')}
            </Button>
          </Box>
          <Typography variant="h4" component="h1">
            {t('urlEncoder.title')}
          </Typography>
        </Box>
      )}

      <Paper elevation={3} sx={{ p: isMobile ? 1.5 : 3, mb: 3 }}>
        {isMobile ? (
          // Mobile: simple stacked layout (like Base64)
          <>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                {t('urlEncoder.input')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={mode === 'encode' ? t('urlEncoder.inputPlaceholderEncode') : t('urlEncoder.inputPlaceholderDecode')}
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
                <Tooltip title={t('urlEncoder.paste') + (pasteStatus === 'success' ? ` | ${t('urlEncoder.pasteSuccess')}` : '')}>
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
              {mode === 'encode' ? t('urlEncoder.encode') : t('urlEncoder.decode')}
            </Button>

            <Box>
              <Typography variant="subtitle1" gutterBottom>
                {t('urlEncoder.output')}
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
                <Tooltip title={copyStatus === 'success' ? t('urlEncoder.copySuccess') : (copyStatus === 'fail' ? t('urlEncoder.copyFail') : t('urlEncoder.copy'))}>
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
                {t('urlEncoder.input')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <TextField
                  fullWidth
                  multiline
                  rows={8}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={mode === 'encode' ? t('urlEncoder.inputPlaceholderEncode') : t('urlEncoder.inputPlaceholderDecode')}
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
                  <Tooltip title={t('urlEncoder.paste') + (pasteStatus === 'success' ? ` | ${t('urlEncoder.pasteSuccess')}` : '')}>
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
                {mode === 'encode' ? t('urlEncoder.encode') : t('urlEncoder.decode')}
              </Button>
            </Box>

            {/* Output area */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" gutterBottom>
                {t('urlEncoder.output')}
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
                  <Tooltip title={copyStatus === 'success' ? t('urlEncoder.copySuccess') : (copyStatus === 'fail' ? t('urlEncoder.copyFail') : t('urlEncoder.copy'))}>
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

      <Paper elevation={2} sx={{ p: isMobile ? 1.5 : 2, mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom sx={{ mb: 2 }}>
          {mode === 'encode' ? t('urlEncoder.encodeSettings') : t('urlEncoder.decodeSettings')}
        </Typography>
        
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, sm: mode === 'encode' ? 6 : 12 }}>
            <FormControl fullWidth size="small">
              <InputLabel>
                {mode === 'encode' ? t('urlEncoder.charset') : t('urlEncoder.sourceCharset')}
              </InputLabel>
              <Select
                value={charset}
                label={mode === 'encode' ? t('urlEncoder.charset') : t('urlEncoder.sourceCharset')}
                onChange={(e) => setCharset(e.target.value)}
              >
                <MenuItem value="UTF-8">UTF-8</MenuItem>
                <MenuItem value="UTF-16">UTF-16</MenuItem>
                <MenuItem value="ISO-8859-1">ISO-8859-1</MenuItem>
                <MenuItem value="ASCII">ASCII</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          {mode === 'encode' && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth size="small">
                <InputLabel>{t('urlEncoder.newlineType')}</InputLabel>
                <Select
                  value={newlineType}
                  label={t('urlEncoder.newlineType')}
                  onChange={(e) => setNewlineType(e.target.value)}
                >
                  <MenuItem value="LF">LF (Unix)</MenuItem>
                  <MenuItem value="CRLF">CRLF (Windows)</MenuItem>
                  <MenuItem value="CR">CR (Mac)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          )}
        </Grid>

        <FormControl component="fieldset">
          {mode === 'encode' ? (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: isMobile ? 'column' : 'row', 
              gap: 1 
            }}>
              <FormControlLabel
                control={
                  <Checkbox 
                    size="small" 
                    checked={lineProcessMode === 'each'}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setLineProcessMode('each');
                      } else {
                        setLineProcessMode('normal');
                      }
                    }}
                  />
                }
                label={t('urlEncoder.encodeEachLine')}
                sx={{ flex: 1 }}
              />
              <FormControlLabel
                control={
                  <Checkbox 
                    size="small" 
                    checked={lineProcessMode === 'chunks'}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setLineProcessMode('chunks');
                      } else {
                        setLineProcessMode('normal');
                      }
                    }}
                  />
                }
                label={t('urlEncoder.splitIntoChunks')}
                sx={{ flex: 1 }}
              />
            </Box>
          ) : (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: isMobile ? 'column' : 'row', 
              gap: 1 
            }}>
              <FormControlLabel
                control={
                  <Checkbox 
                    size="small" 
                    checked={lineProcessMode === 'each'}
                    onChange={(e) => setLineProcessMode(e.target.checked ? 'each' : 'normal')}
                  />
                }
                label={t('urlEncoder.decodeEachLine')}
                sx={{ flex: 1 }}
              />
            </Box>
          )}
        </FormControl>
      </Paper>
      
      {isMobile && (
        <Snackbar
          open={copyStatus === 'success' || copyStatus === 'fail'}
          autoHideDuration={2000}
          onClose={() => setCopyStatus('')}
          message={copyStatus === 'success' ? (t('urlEncoder.copySuccess') || '复制成功') : (t('urlEncoder.copyFail') || '复制失败')}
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
            message={t('urlEncoder.pasteSuccess') || '粘贴成功！'}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          />
        </>
      )}
    </Container>
  );
};

export default UrlEncodeOrDecode; 