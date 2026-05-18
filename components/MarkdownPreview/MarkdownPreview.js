import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  TextField,
  Tooltip
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import ComputerIcon from '@mui/icons-material/Computer';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../../theme';
import { setCookie, getCookie } from '../../utils/cookie';
import Snackbar from '@mui/material/Snackbar';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { markdownDemoData } from './demoData';

const MarkdownPreview = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [input, setInput] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedInput = getCookie('markdown_input');
      return savedInput || markdownDemoData;
    }
    return markdownDemoData;
  });
  
  const [previewMode, setPreviewMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedMode = getCookie('markdown_preview_mode');
      // Mobile defaults to desktop preview unless saved
      if (isMobile && !savedMode) {
        return 'desktop';
      }
      return savedMode || 'mobile';
    }
    return 'mobile';
  });
  
  const [copyStatus, setCopyStatus] = useState('');
  const [pasteStatus, setPasteStatus] = useState('');
  const [pasteErrorMsg, setPasteErrorMsg] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = getCookie('markdownPreview_isFullscreen');
    return saved ? JSON.parse(saved) : false;
  });
  
  const inputRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCookie('markdown_input', input);
    }
  }, [input]);

  // Persist fullscreen and control body overflow
  useEffect(() => {
    setCookie('markdownPreview_isFullscreen', JSON.stringify(isFullscreen));
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isFullscreen]);

  // Native scrolling; no sync needed

  const parseMarkdown = (markdown) => {
    if (!markdown.trim()) {
      return '<p style="color: #999; text-align: center; padding: 40px;">开始输入 Markdown 内容...</p>';
    }
    
    try {
      let html;
      if (typeof marked.parse === 'function') {
        html = marked.parse(markdown);
      } else if (typeof marked === 'function') {
        html = marked(markdown);
      } else {
        throw new Error('marked library not found');
      }
      
      if (typeof window !== 'undefined' && typeof DOMPurify !== 'undefined') {
        return DOMPurify.sanitize(html);
      }
      
      return html;
    } catch (error) {
      console.error('Markdown parsing error:', error);
      return `<p style="color: #f44336; padding: 20px;">解析错误: ${error.message}</p>`;
    }
  };

  const handleTogglePreviewMode = () => {
    const newMode = previewMode === 'mobile' ? 'desktop' : 'mobile';
    setPreviewMode(newMode);
    if (typeof window !== 'undefined') {
      setCookie('markdown_preview_mode', newMode);
    }
  };

  const handleToggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleCopy = () => {
    // Clear prior status to avoid conflicts
    setCopyStatus('');
    
    // Text from preview region
    let textToCopy = '';
    
    if (previewRef.current) {
      // Plain text from preview
      textToCopy = previewRef.current.textContent || previewRef.current.innerText || '';
    }
    
    // Fall back to raw markdown input
    if (!textToCopy.trim()) {
      textToCopy = input;
    }
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy)
        .then(() => {
          setCopyStatus('success');
          setTimeout(() => setCopyStatus(''), 2000);
        })
        .catch(() => {
          fallbackCopy(textToCopy);
        });
    } else {
      fallbackCopy(textToCopy);
    }
  };

  const fallbackCopy = (textToCopy) => {
    try {
      const textField = document.createElement('textarea');
      textField.value = textToCopy;
      document.body.appendChild(textField);
      textField.select();
      document.execCommand('copy');
      document.body.removeChild(textField);
      setCopyStatus('success');
      setTimeout(() => setCopyStatus(''), 2000);
    } catch (e) {
      setCopyStatus('fail');
      setTimeout(() => setCopyStatus(''), 2000);
      alert(t('markdownPreview.copyNotSupported'));
    }
  };

  const handlePaste = async () => {
    // Clear prior status to avoid conflicts
    setPasteStatus('');
    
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
      setPasteErrorMsg(t('markdownPreview.pasteNotSupported'));
      setTimeout(() => setPasteStatus(''), 2000);
    }
  };

  return (
    <Box sx={{ 
      minHeight: isFullscreen ? '100vh' : '100vh',
      px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 2 },
      py: 2,
      ...(isFullscreen && {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
        backgroundColor: theme.palette.background.default,
        overflow: 'auto'
      })
    }}>
            {/* Top-right icons — desktop only */}
      {!isMobile && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          {/* Fullscreen toggle */}
          <Tooltip title={isFullscreen ? t('markdownPreview.exitFullscreen') : t('markdownPreview.fullscreen')}>
            <Box
              onClick={handleToggleFullscreen}
              sx={{
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                borderRadius: '4px',
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                }
              }}
            >
              {isFullscreen ? (
                <FullscreenExitIcon sx={{ fontSize: '20px', color: theme.palette.text.secondary }} />
              ) : (
                <FullscreenIcon sx={{ fontSize: '20px', color: theme.palette.text.secondary }} />
              )}
            </Box>
          </Tooltip>
          
          {/* Preview mode toggle */}
          <Tooltip title={previewMode === 'mobile' ? t('markdownPreview.desktopPreview') : t('markdownPreview.mobilePreview')}>
            <Box
              onClick={handleTogglePreviewMode}
              sx={{
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                borderRadius: '4px',
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                }
              }}
            >
              {previewMode === 'mobile' ? (
                <PhoneAndroidIcon sx={{ fontSize: '20px', color: theme.palette.text.secondary }} />
              ) : (
                <ComputerIcon sx={{ fontSize: '20px', color: theme.palette.text.secondary }} />
              )}
            </Box>
          </Tooltip>
        </Box>
      )}

      {/* Main content */}
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: isMobile ? 'column' : 'row',
          gap: 3,
          alignItems: 'flex-start'
        }}
      >
        {/* Editor */}
        <Box sx={{ flex: 1, width: '100%', position: 'relative' }}>
          <TextField
            fullWidth
            multiline
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('markdownPreview.inputPlaceholder')}
            variant="outlined"
            inputRef={inputRef}
            sx={{
              '& .MuiInputBase-root': { 
                minHeight: '100vh',
                alignItems: 'flex-start'
              },
              '& textarea': {
                fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, source-code-pro, monospace',
                fontSize: '14px',
                lineHeight: '1.6',
                resize: 'none',
                overflow: 'visible',
                minHeight: '100vh',
              },
            }}
          />
          {/* Paste control — top-right inside editor */}
          {isMobile ? (
            <Box 
              onClick={handlePaste}
              sx={{ 
                position: 'absolute',
                top: '8px',
                right: '8px',
                padding: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                borderRadius: '4px',
                backgroundColor: theme.palette.background.paper,
                border: '1px solid',
                borderColor: theme.palette.divider,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                }
              }}
            >
              <ContentPasteIcon sx={{ fontSize: '16px', color: theme.palette.text.secondary }} />
            </Box>
          ) : (
            <Tooltip title={pasteStatus === 'success' ? t('markdownPreview.pasteSuccess') : t('markdownPreview.paste')}>
              <Box 
                onClick={handlePaste}
                sx={{ 
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  borderRadius: '4px',
                  backgroundColor: theme.palette.background.paper,
                  border: '1px solid',
                  borderColor: theme.palette.divider,
                  '&:hover': {
                    backgroundColor: theme.palette.action.hover,
                  }
                }}
              >
                <ContentPasteIcon sx={{ fontSize: '16px', color: theme.palette.text.secondary }} />
              </Box>
            </Tooltip>
          )}
        </Box>

        {/* Preview pane */}
        <Box sx={{ flex: 1, width: '100%' }}>
          <Box 
            sx={{ 
              display: 'flex',
              justifyContent: previewMode === 'mobile' ? 'center' : 'flex-start',
              alignItems: 'flex-start',
              width: '100%'
            }}
          >
            <Box 
              ref={previewRef}
              sx={{
                position: 'relative',
                width: previewMode === 'mobile' ? '375px' : '100%',
                minHeight: '100vh',
                border: previewMode === 'mobile' ? '1px solid #e0e0e0' : 'none',
                borderRadius: previewMode === 'mobile' ? '12px' : '0',
                backgroundColor: theme.palette.background.paper,
                p: previewMode === 'mobile' ? 3 : 2,
                boxShadow: previewMode === 'mobile' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                overflow: 'visible',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                '& h1, & h2, & h3, & h4, & h5, & h6': {
                  margin: '24px 0 12px 0',
                  lineHeight: '1.4',
                  color: theme.palette.text.primary,
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  '&:first-of-type': {
                    marginTop: 0
                  }
                },
                '& p': {
                  margin: '12px 0',
                  lineHeight: '1.6',
                  color: theme.palette.text.primary,
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  whiteSpace: 'pre-wrap',
                  '&:first-of-type': {
                    marginTop: 0
                  },
                  '&:last-of-type': {
                    marginBottom: 0
                  }
                },
                '& ul, & ol': {
                  margin: '12px 0',
                  paddingLeft: '24px'
                },
                '& li': {
                  margin: '4px 0',
                  lineHeight: '1.6',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word'
                },
                '& blockquote': {
                  margin: '16px 0',
                  paddingLeft: '16px',
                  borderLeft: '4px solid',
                  borderLeftColor: theme.palette.primary.main,
                  color: theme.palette.text.secondary,
                  fontStyle: 'italic',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word'
                },
                '& code': {
                  backgroundColor: theme.palette.action.hover,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, source-code-pro, monospace',
                  fontSize: '0.875em',
                  color: theme.palette.text.primary,
                },
                '& pre': {
                  backgroundColor: theme.palette.action.hover,
                  padding: '16px',
                  borderRadius: '8px',
                  overflow: 'auto',
                  margin: '16px 0',
                  '& code': {
                    backgroundColor: 'transparent',
                    padding: 0
                  }
                },
                '& table': {
                  borderCollapse: 'collapse',
                  width: '100%',
                  margin: '16px 0'
                },
                '& th, & td': {
                  border: '1px solid',
                  borderColor: theme.palette.divider,
                  padding: '12px 16px',
                  textAlign: 'left',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word'
                },
                '& th': {
                  backgroundColor: theme.palette.action.hover,
                  fontWeight: 'bold'
                },
                '& strong': {
                  fontWeight: 'bold',
                  color: theme.palette.text.primary,
                },
                '& em': {
                  fontStyle: 'italic',
                },
                '& a': {
                  color: theme.palette.primary.main,
                  textDecoration: 'none',
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }
              }}
            >
              <div 
                dangerouslySetInnerHTML={{ __html: parseMarkdown(input) }}
              />
              {/* Copy control — top-right inside preview */}
              {isMobile ? (
                <Box 
                  onClick={handleCopy}
                  sx={{ 
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    padding: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    backgroundColor: theme.palette.background.paper,
                    border: '1px solid',
                    borderColor: theme.palette.divider,
                    '&:hover': {
                      backgroundColor: theme.palette.action.hover,
                    }
                  }}
                >
                  <ContentCopyIcon sx={{ fontSize: '16px', color: theme.palette.text.secondary }} />
                </Box>
              ) : (
                <Tooltip title={copyStatus === 'success' ? t('markdownPreview.copySuccess') : (copyStatus === 'fail' ? t('markdownPreview.copyFail') : t('markdownPreview.copy'))}>
                  <Box 
                    onClick={handleCopy}
                    sx={{ 
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      padding: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      borderRadius: '4px',
                      backgroundColor: theme.palette.background.paper,
                      border: '1px solid',
                      borderColor: theme.palette.divider,
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      }
                    }}
                  >
                    <ContentCopyIcon sx={{ fontSize: '16px', color: theme.palette.text.secondary }} />
                  </Box>
                </Tooltip>
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Snackbar for mobile */}
      {isMobile && (
        <>
          <Snackbar
            open={copyStatus === 'success'}
            autoHideDuration={2000}
            onClose={() => setCopyStatus('')}
            message={t('markdownPreview.copySuccess') || '复制成功'}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          />
          <Snackbar
            open={copyStatus === 'fail'}
            autoHideDuration={2000}
            onClose={() => setCopyStatus('')}
            message={t('markdownPreview.copyFail') || '复制失败'}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          />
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
            message={t('markdownPreview.pasteSuccess') || '粘贴成功！'}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          />
        </>
      )}
    </Box>
  );
};

export default MarkdownPreview;