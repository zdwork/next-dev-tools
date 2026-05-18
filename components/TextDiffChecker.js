import React, { useState, useEffect, useRef } from 'react';
import {
  TextField,
  Box,
  Typography,
  Paper,
  Button,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';

import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer';
// import 'react-diff-view/style/index.css';
import styled from 'styled-components';
import { setCookie, getCookie } from '../utils/cookie';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import ClearIcon from '@mui/icons-material/Clear';
import Snackbar from '@mui/material/Snackbar';

const ContainerWrapper = styled.div`
  background-color: ${props => props.$bgColor || '#f5f5f5'};
  width: 100%;
  max-width: 100vw;
  display: flex;
  flex-direction: column;
  ${props => props.$isFullscreen
    ? `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 1000;
      overflow-x: hidden;
      height: 100vh;
    `
    : `
      height: calc(100vh - 48px);
      min-height: calc(100vh - 48px);
    `
  }
  @media (max-width: 600px) {
    width: 100%;
    max-width: 100vw;
    min-width: 0;
    padding: 0;
  }
`;

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100vw;
  min-width: 0;
  padding: 24px;
  box-sizing: border-box;
  background: ${props => props.$bgColor};
  flex: 1;
  @media (max-width: 600px) {
    padding: 8px;
  }
`;

const PaperWrapper = styled(Paper)`
  position: relative;
  width: 100%;
  max-width: 100vw;
  min-width: 0;
  padding: 20px;
  border-radius: ${props => props.$isFullscreen ? '0' : '24px'};
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  flex: 1;
  @media (max-width: 600px) {
    padding: 8px;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const ButtonWrapper = styled.div`
  position: relative;
`;

const StyledIconButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 4px;
  border: 1px solid ${props => props.$borderColor};
  background: transparent;
  color: ${props => props.$color};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  padding: 0;

  &:hover {
    background: ${props => props.$hoverBgColor};
    color: ${props => props.$hoverColor};
  }
`;

const Tooltip = styled.div`
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: ${props => props.$show ? 1 : 0};
  visibility: ${props => props.$show ? 'visible' : 'hidden'};
  transition: all 0.2s;
  margin-top: 4px;
  pointer-events: none;
`;

const FullscreenIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
  </svg>
);

const ExitFullscreenIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 20H5a2 2 0 0 1-2-2v-4m18 6v-4a2 2 0 0 0-2-2h-4M4 4h4a2 2 0 0 1 2 2v4m6-6h-4a2 2 0 0 0-2 2v4"/>
  </svg>
);

const InputArea = styled.div`
  flex: 1;
  min-height: 240px;
  display: flex;
  gap: 16px;
  margin-top: 0;
  @media (max-width: 600px) {
    gap: 8px;
    margin-top: 0;
    min-height: 120px;
  }
`;

const InputBox = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  position: relative;
  height: 100%;
`;

const LineNumberColumn = styled.div`
  width: 32px;
  background: transparent;
  color: #888;
  font-family: monospace;
  font-size: 15px;
  line-height: 1.4375em;
  user-select: none;
  box-sizing: border-box;
  padding: 16.5px 0;
  overflow-y: auto;
  overflow-x: hidden;
  height: 100%;
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 2;
  pointer-events: none;
  border-right: 1px solid ${props => props.$dividerColor};
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  & > div {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 1.4375em;
    line-height: 1.4375em;
  }
`;

const StyledTextField = styled(TextField)`
  flex: 1;
  display: flex;
  height: 100%;
  & .MuiInputBase-root {
    flex: 1;
    display: flex;
    align-items: stretch;
    padding-left: 40px !important; /* Space for line numbers */
    padding-top: 16.5px !important;
    padding-bottom: 16.5px !important;
    box-sizing: border-box;
    height: 100%;
    overflow: hidden;
  }
  & textarea {
    flex: 1;
    min-height: 0;
    resize: none !important;
    font-family: monospace;
    font-size: 15px;
    line-height: 1.4375em !important;
    word-break: break-all;
    overflow-wrap: break-word;
    white-space: pre-wrap;
    hyphens: none;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    box-sizing: border-box;
    padding: 0 !important;
    margin: 0 !important;
    height: 100% !important;
    border: none !important;
    outline: none !important;
  }
`;

const TextDiffChecker = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [viewType, setViewType] = useState('split'); // split/unified
  const [mergeResult, setMergeResult] = useState('');
  const [mergeType, setMergeType] = useState(''); // 'left' | 'right'
  const [isFullscreen, setIsFullscreen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = getCookie('textDiff_isFullscreen');
    return saved ? JSON.parse(saved) : false;
  });
  const [hoveredButton, setHoveredButton] = useState(null);
  const [showMergeResult, setShowMergeResult] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const [leftLineCount, setLeftLineCount] = useState(1);
  const [rightLineCount, setRightLineCount] = useState(1);
  const leftTextAreaRef = useRef(null);
  const rightTextAreaRef = useRef(null);
  const leftLineNumberRef = useRef(null);
  const rightLineNumberRef = useRef(null);
  const [leftFocus, setLeftFocus] = useState(false);
  const [rightFocus, setRightFocus] = useState(false);
  const [leftHover, setLeftHover] = useState(false);
  const [rightHover, setRightHover] = useState(false);
  // node_modules/@mui/material/OutlinedInput/OutlinedInput.js
  const normalDividerColor = theme.palette.mode === 'dark'
    ? 'rgba(255,255,255,0.23)'
    : 'rgba(0,0,0,0.23)';
  const activeDividerColor = theme.palette.primary.main;
  const hoverDividerColor = theme.palette.text.primary;

  useEffect(() => {
    setCookie('textDiff_isFullscreen', JSON.stringify(isFullscreen));
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isFullscreen]);

  useEffect(() => {
    setLeftLineCount(left.split('\n').length || 1);
  }, [left]);
  useEffect(() => {
    setRightLineCount(right.split('\n').length || 1);
  }, [right]);

  // Sync line number scroll with textarea
  useEffect(() => {
    const ta = leftTextAreaRef.current;
    const ln = leftLineNumberRef.current;
    if (!ta || !ln) return;
    const handleScroll = () => {
      ln.scrollTop = ta.scrollTop;
    };
    ta.addEventListener('scroll', handleScroll);
    return () => ta.removeEventListener('scroll', handleScroll);
  }, []);
  useEffect(() => {
    const ta = rightTextAreaRef.current;
    const ln = rightLineNumberRef.current;
    if (!ta || !ln) return;
    const handleScroll = () => {
      ln.scrollTop = ta.scrollTop;
    };
    ta.addEventListener('scroll', handleScroll);
    return () => ta.removeEventListener('scroll', handleScroll);
  }, []);

  // Merge to left
  const handleMergeLeft = () => {
    setMergeResult(left);
    setMergeType('left');
    setShowMergeResult(true);
  };
  // Merge to right
  const handleMergeRight = () => {
    setMergeResult(right);
    setMergeType('right');
    setShowMergeResult(true);
  };
  // Copy merge result
  const handleCopy = () => {
    if (mergeResult) {
      navigator.clipboard.writeText(mergeResult)
        .then(() => {
          setCopyStatus('success');
          setShowSnackbar(true);
        })
        .catch(() => {
          setCopyStatus('fail');
          setShowSnackbar(true);
        });
    }
  };

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setHoveredButton(null);
  };

  const getDividerColor = (focus, hover) => {
    if (focus) return activeDividerColor;
    if (hover) return hoverDividerColor;
    return normalDividerColor;
  };

  // Normalize empty lines for diff viewer
  const processTextForDiff = (text) => {
    if (!text) return '';
    // Replace empty lines with space so diff does not skip them
    return text.replace(/^$/gm, ' ');
  };

  return (
    <>
      <ContainerWrapper $isFullscreen={isFullscreen} $bgColor={theme.palette.background.default}>
        <StyledContainer 
          $bgColor={theme.palette.background.default}
        >
          <PaperWrapper
            elevation={3}
            $isFullscreen={isFullscreen}
            $isMobile={isMobile}
          >
            <Box sx={{ mb: 0 }}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 2, gap: 1 }}>
                <ButtonGroup>
                  <ToggleButtonGroup
                    value={viewType}
                    exclusive
                    onChange={(_, val) => val && setViewType(val)}
                    size="small"
                  >
                    <ToggleButton value="split">{t('textDiff.split') || '分栏'}</ToggleButton>
                    <ToggleButton value="unified">{t('textDiff.unified') || '合并'}</ToggleButton>
                  </ToggleButtonGroup>
                  <ButtonWrapper>
                    <StyledIconButton
                      onClick={handleFullscreen}
                      onMouseEnter={() => setHoveredButton('fullscreen')}
                      onMouseLeave={() => setHoveredButton(null)}
                      $color={theme.palette.text.primary}
                      $borderColor={theme.palette.mode === 'dark' ? '#444b58' : theme.palette.divider}
                      $hoverBgColor={theme.palette.card.hover}
                      $hoverColor={theme.palette.text.primary}
                    >
                      {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
                      <Tooltip $show={hoveredButton === 'fullscreen'}>
                        {isFullscreen ? t('textDiff.exitFullscreen') : t('textDiff.fullscreen')}
                      </Tooltip>
                    </StyledIconButton>
                  </ButtonWrapper>
                </ButtonGroup>
              </Box>
              <Box sx={{ overflowX: 'auto', borderRadius: 2, border: '1px solid #eee', width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
                {(left === '' && right === '') ? (
                  <Box sx={{ color: '#bbb', textAlign: 'center', py: 6 }}>
                    {t('textDiff.noResult')}
                  </Box>
                ) : (left === right && left !== '' && left.split('\n').length === 1) ? (
                  <Box sx={{ color: theme.palette.text.primary, textAlign: 'center', py: 6 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2 }}>
                      {left}
                    </Typography>
                  </Box>
                ) : (
                  <ReactDiffViewer
                    oldValue={processTextForDiff(left)}
                    newValue={processTextForDiff(right)}
                    splitView={viewType === 'split'}
                    compareMethod={DiffMethod.CHARS}
                    leftTitle={t('textDiff.leftTitle')}
                    rightTitle={t('textDiff.rightTitle')}
                    showDiffOnly={false}
                    disableWordDiff={false}
                    hideLineNumbers={false}
                    styles={{
                      contentText: {
                        color: '#1f2328',
                        whiteSpace: 'pre-wrap'
                      },
                      line: {
                        whiteSpace: 'pre-wrap'
                      }
                    }}
                  />
                )}
              </Box>
            </Box>
            {/* Merge result panel */}
            {showMergeResult && mergeResult && (
              <Box sx={{ mt: 3, position: 'relative' }}>
                <IconButton
                  size="small"
                  onClick={() => setShowMergeResult(false)}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    zIndex: 2,
                    background: theme.palette.mode === 'dark' ? 'transparent' : 'rgba(255,255,255,0.7)',
                    color: theme.palette.text.primary,
                    '&:hover': {
                      background: theme.palette.card.hover,
                      color: theme.palette.text.primary,
                    }
                  }}
                  aria-label={t('textDiff.hideMergedResult')}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                  {mergeType === 'left' ? t('textDiff.mergedLeftResult') : t('textDiff.mergedRightResult')}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={8}
                  maxRows={50}
                  value={mergeResult}
                  InputProps={{ readOnly: true }}
                  sx={{
                    fontFamily: 'monospace',
                    '& .MuiInputBase-root': { minHeight: '192px' },
                    '& textarea': {
                      fontFamily: 'monospace',
                      fontSize: 15,
                      wordBreak: 'break-all',
                      overflowWrap: 'break-word',
                      whiteSpace: 'pre-wrap',
                      hyphens: 'none',
                      resize: 'vertical',
                      minHeight: 0,
                    },
                    pt: 1,
                  }}
                />
                <Box sx={{ textAlign: 'right', mt: 1 }}>
                  <Button variant="contained" color="success" size="small" onClick={handleCopy}>
                    {t('textDiff.copyMerged')}
                  </Button>
                </Box>
              </Box>
            )}
            {/* Merge action buttons */}
            <Box sx={{ display: 'flex', gap: 2, mt: 2, mb: 2, justifyContent: 'center' }}>
              <Button variant="outlined" color="primary" onClick={handleMergeLeft} sx={{ px: 4 }}>
                {t('textDiff.mergeToLeft')}
              </Button>
              <Button variant="outlined" color="primary" onClick={handleMergeRight} sx={{ px: 4 }}>
                {t('textDiff.mergeToRight')}
              </Button>
            </Box>
            {/* Input area */}
            <InputArea>
              <InputBox>
                <LineNumberColumn
                  ref={leftLineNumberRef}
                  $dividerColor={getDividerColor(leftFocus, leftHover)}
                >
                  {Array.from({ length: leftLineCount }).map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </LineNumberColumn>
                <StyledTextField
                  fullWidth
                  multiline
                  value={left}
                  onChange={e => setLeft(e.target.value)}
                  placeholder={t('textDiff.leftPlaceholder')}
                  variant="outlined"
                  inputRef={leftTextAreaRef}
                  InputProps={{
                    readOnly: false,
                    style: { paddingLeft: 40 },
                  }}
                  sx={{
                    '& .MuiInputBase-root': {
                      paddingLeft: '40px',
                    }
                  }}
                  onFocus={() => setLeftFocus(true)}
                  onBlur={() => setLeftFocus(false)}
                  onMouseEnter={() => setLeftHover(true)}
                  onMouseLeave={() => setLeftHover(false)}
                />
                {left && (
                  <IconButton
                    size="small"
                    onClick={() => setLeft('')}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      zIndex: 2,
                      background: theme.palette.mode === 'dark' ? 'transparent' : 'rgba(255,255,255,0.7)',
                      color: theme.palette.text.primary,
                      '&:hover': {
                        background: theme.palette.card.hover,
                        color: theme.palette.text.primary,
                      }
                    }}
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                )}
              </InputBox>
              <InputBox>
                <LineNumberColumn
                  ref={rightLineNumberRef}
                  $dividerColor={getDividerColor(rightFocus, rightHover)}
                >
                  {Array.from({ length: rightLineCount }).map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </LineNumberColumn>
                <StyledTextField
                  fullWidth
                  multiline
                  value={right}
                  onChange={e => setRight(e.target.value)}
                  placeholder={t('textDiff.rightPlaceholder')}
                  variant="outlined"
                  inputRef={rightTextAreaRef}
                  InputProps={{
                    readOnly: false,
                    style: { paddingLeft: 40 },
                  }}
                  sx={{
                    '& .MuiInputBase-root': {
                      paddingLeft: '40px',
                    }
                  }}
                  onFocus={() => setRightFocus(true)}
                  onBlur={() => setRightFocus(false)}
                  onMouseEnter={() => setRightHover(true)}
                  onMouseLeave={() => setRightHover(false)}
                />
                {right && (
                  <IconButton
                    size="small"
                    onClick={() => setRight('')}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      zIndex: 2,
                      background: theme.palette.mode === 'dark' ? 'transparent' : 'rgba(255,255,255,0.7)',
                      color: theme.palette.text.primary,
                      '&:hover': {
                        background: theme.palette.card.hover,
                        color: theme.palette.text.primary,
                      }
                    }}
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                )}
              </InputBox>
            </InputArea>
          </PaperWrapper>
        </StyledContainer>
      </ContainerWrapper>
      <Snackbar
        open={showSnackbar}
        autoHideDuration={2000}
        onClose={() => setShowSnackbar(false)}
        message={copyStatus === 'success' ? t('textDiff.copySuccess') : t('textDiff.copyFail')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </>
  );
};

export default TextDiffChecker; 