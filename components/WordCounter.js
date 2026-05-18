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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import Snackbar from '@mui/material/Snackbar';

const WordCounter = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const [pasteStatus, setPasteStatus] = useState('');
  const [pasteErrorMsg, setPasteErrorMsg] = useState('');

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Compute text statistics
  const getStats = (text) => {
    if (!text) {
      return {
        totalChars: 0,
        totalCharWords: 0,
        chineseChars: 0,
        chineseSymbols: 0,
        englishLetters: 0,
        englishWords: 0,
        englishSymbols: 0,
        numbers: 0,
        sentences: 0,
        paragraphs: 0,
        charsWithoutSpaces: 0,
        spaces: 0,
        lineBreaks: 0
      };
    }

    // Chinese characters (Han only, no punctuation)
    const chineseRegex = /[\u4e00-\u9fff]/g;
    const chineseChars = (text.match(chineseRegex) || []).length;

    // Chinese symbols and punctuation
    const chineseSymbolRegex = /[\u3000-\u303f\uff00-\uffef\u3001-\u303f]/g;
    const chineseSymbols = (text.match(chineseSymbolRegex) || []).length;

    // English letters
    const englishLetterRegex = /[a-zA-Z]/g;
    const englishLetters = (text.match(englishLetterRegex) || []).length;

    // English words
    const englishWordRegex = /\b[a-zA-Z]+\b/g;
    const englishWords = (text.match(englishWordRegex) || []).length;

    // English symbols
    const englishSymbolRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/g;
    const englishSymbols = (text.match(englishSymbolRegex) || []).length;

    // Digit characters
    const numberRegex = /\d/g;
    const numbers = (text.match(numberRegex) || []).length;

    // Sentences (ending with . ! ? etc.)
    const sentenceRegex = /[.!?。！？]+/g;
    const sentences = (text.match(sentenceRegex) || []).length;

    // Paragraphs (newline-separated)
    const paragraphs = text.split(/\n+/).filter(para => para.trim().length > 0).length;

    // Total bytes (ASCII=1, CJK=2)
    const totalChars = text.split('').reduce((sum, char) => sum + (char.charCodeAt(0) > 127 ? 2 : 1), 0);

    // Characters excluding whitespace
    const charsWithoutSpaces = text.replace(/\s/g, '').length;

    // Count contiguous digit blocks
    const numberBlocks = (text.match(/\d+/g) || []).length;
    
    // Line breaks
    const lineBreaks = (text.match(/\n/g) || []).length;
    
    // Spaces (excluding line breaks)
    const spaces = (text.match(/[ \t\f\v\u00A0\u2028\u2029]/g) || []).length;
    
    // Total word count: CJK + English words + digits + CJK punctuation + spaces + line breaks
    // Chinese convention: each Han char, digit, CJK punct, space, and line break counts as one
    const totalCharWords = chineseChars + englishWords + numbers + chineseSymbols + spaces + lineBreaks;

    return {
      totalChars,
      totalCharWords,
      chineseChars,
      chineseSymbols,
      englishLetters,
      englishWords,
      englishSymbols,
      numbers,
      sentences,
      paragraphs,
      charsWithoutSpaces,
      spaces,
      lineBreaks
    };
  };

  const stats = getStats(input);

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
      setPasteErrorMsg(t('wordCounter.pasteNotSupported'));
      setTimeout(() => setPasteStatus(''), 2000);
    }
  };

  const statsData = [
    { label: t('wordCounter.chineseChars'), value: stats.chineseChars },
    { label: t('wordCounter.chineseSymbols'), value: stats.chineseSymbols },
    { label: t('wordCounter.englishLetters'), value: stats.englishLetters },
    { label: t('wordCounter.englishWords'), value: stats.englishWords },
    { label: t('wordCounter.englishSymbols'), value: stats.englishSymbols },
    { label: t('wordCounter.numbers'), value: stats.numbers },
    { label: t('wordCounter.spaces'), value: stats.spaces },
    { label: t('wordCounter.lineBreaks'), value: stats.lineBreaks },
    { label: t('wordCounter.charsWithoutSpaces'), value: stats.charsWithoutSpaces }
  ];

  return (
    <Container maxWidth={isMobile ? 'xs' : 'lg'} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 } }}>
      {isMobile ? (
        // Mobile: title on its own row
        <Typography variant="h5" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
          {t('wordCounter.title')}
        </Typography>
      ) : (
        // Desktop: centered title
        <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
          {t('wordCounter.title')}
        </Typography>
      )}

      <Paper elevation={3} sx={{ p: isMobile ? 1.5 : 3, mb: 3 }}>
        {isMobile ? (
          // Mobile: stacked layout
          <>
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('wordCounter.inputPlaceholder')}
                  variant="outlined"
                  inputRef={inputRef}
                  sx={{
                    '& .MuiInputBase-root': { minHeight: '150px' },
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
                                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Tooltip title={pasteStatus === 'success' ? t('wordCounter.pasteSuccess') : t('wordCounter.paste')}>
                    <IconButton onClick={handlePaste} size="medium">
                      <ContentPasteIcon fontSize="medium" />
                    </IconButton>
                  </Tooltip>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setInput('')}
                  >
                    {t('wordCounter.clear')}
                  </Button>
                </Box>
              </Box>
            </Box>

            {/* Mobile: summary stats */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center', mb: 3 }}>
              <Box sx={{ 
                textAlign: 'center',
                p: 2,
                minWidth: '120px',
                backgroundColor: theme.palette.background.paper,
                borderRadius: 2,
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                border: `1px solid ${theme.palette.divider}`
              }}>
                <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>{stats.totalCharWords}</Typography>
                <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>{t('wordCounter.totalWords')}</Typography>
              </Box>
              <Box sx={{ 
                textAlign: 'center',
                p: 2,
                minWidth: '120px',
                backgroundColor: theme.palette.background.paper,
                borderRadius: 2,
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                border: `1px solid ${theme.palette.divider}`
              }}>
                <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>{stats.totalChars}</Typography>
                <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>{t('wordCounter.totalChars')}</Typography>
              </Box>
              <Box sx={{ 
                textAlign: 'center',
                p: 2,
                minWidth: '120px',
                backgroundColor: theme.palette.background.paper,
                borderRadius: 2,
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                border: `1px solid ${theme.palette.divider}`
              }}>
                <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>{stats.sentences}</Typography>
                <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>{t('wordCounter.sentences')}</Typography>
              </Box>
              <Box sx={{ 
                textAlign: 'center',
                p: 2,
                minWidth: '120px',
                backgroundColor: theme.palette.background.paper,
                borderRadius: 2,
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                border: `1px solid ${theme.palette.divider}`
              }}>
                <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>{stats.paragraphs}</Typography>
                <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>{t('wordCounter.paragraphs')}</Typography>
              </Box>
            </Box>

            {/* Detailed stats table */}
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              {t('wordCounter.statistics')}
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableBody>
                  {statsData.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.label}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', color: theme.palette.primary.main }}>
                        {item.value}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        ) : (
          // Desktop: side-by-side layout
                      <Box sx={{ display: 'flex', gap: 3 }}>
              {/* Left: input */}
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={12}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t('wordCounter.inputPlaceholder')}
                    variant="outlined"
                    inputRef={inputRef}
                    sx={{
                      '& .MuiInputBase-root': { minHeight: '300px' },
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
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Tooltip title={pasteStatus === 'success' ? t('wordCounter.pasteSuccess') : t('wordCounter.paste')}>
                      <IconButton onClick={handlePaste} size="small">
                        <ContentPasteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setInput('')}
                    >
                      {t('wordCounter.clear')}
                    </Button>
                  </Box>
                </Box>
                
                {/* Core stats below input */}
                <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
                  <Box sx={{ 
                    textAlign: 'center', 
                    p: 2.5, 
                    border: `1px solid ${theme.palette.divider}`, 
                    borderRadius: 2, 
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                      transform: 'translateY(-1px)'
                    }
                  }}>
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>{stats.totalCharWords}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>{t('wordCounter.totalWords')}</Typography>
                  </Box>
                  <Box sx={{ 
                    textAlign: 'center', 
                    p: 2.5, 
                    border: `1px solid ${theme.palette.divider}`, 
                    borderRadius: 2, 
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                      transform: 'translateY(-1px)'
                    }
                  }}>
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>{stats.totalChars}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>{t('wordCounter.totalChars')}</Typography>
                  </Box>
                  <Box sx={{ 
                    textAlign: 'center', 
                    p: 2.5, 
                    border: `1px solid ${theme.palette.divider}`, 
                    borderRadius: 2, 
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                      transform: 'translateY(-1px)'
                    }
                  }}>
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>{stats.sentences}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>{t('wordCounter.sentences')}</Typography>
                  </Box>
                  <Box sx={{ 
                    textAlign: 'center', 
                    p: 2.5, 
                    border: `1px solid ${theme.palette.divider}`, 
                    borderRadius: 2, 
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                      transform: 'translateY(-1px)'
                    }
                  }}>
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>{stats.paragraphs}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>{t('wordCounter.paragraphs')}</Typography>
                  </Box>
                </Box>
              </Box>

                          {/* Right: detailed stats table */}
              <Box sx={{ width: 350 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {t('wordCounter.statistics')}
                </Typography>
                
                {/* Detailed stats table */}
                <TableContainer sx={{ 
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 2,
                  backgroundColor: theme.palette.background.paper,
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}>
                  <Table size="small">
                    <TableBody>
                      {statsData.map((item, index) => (
                        <TableRow 
                          key={index}
                          sx={{
                            '&:hover': {
                              backgroundColor: theme.palette.action.hover,
                            },
                            '&:not(:last-child) td': {
                              borderBottomColor: theme.palette.divider,
                            }
                          }}
                        >
                          <TableCell sx={{ 
                            py: 1.5, 
                            fontSize: '0.875rem',
                            color: 'text.secondary',
                            fontWeight: 500
                          }}>
                            {item.label}
                          </TableCell>
                          <TableCell 
                            align="right" 
                            sx={{ 
                              py: 1.5,
                              fontWeight: 600, 
                              color: theme.palette.primary.main,
                              fontSize: '0.875rem',
                              fontVariantNumeric: 'tabular-nums'
                            }}
                          >
                            {item.value}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
          </Box>
        )}
      </Paper>
      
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
            message={t('wordCounter.pasteSuccess') || '粘贴成功！'}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          />
        </>
      )}
    </Container>
  );
};

export default WordCounter;