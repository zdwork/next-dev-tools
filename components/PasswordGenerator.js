import React, { useState, useRef } from 'react';
import {
  Container, Box, Typography, Paper, Button, IconButton, Tooltip, Slider, TextField, FormControlLabel, Checkbox, Snackbar, Select, MenuItem, ListItemText
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import SettingsIcon from '@mui/icons-material/Settings';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { setCookie, getCookie } from '../utils/cookie';
import { MOBILE_SIDE_PADDING } from '../theme';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import InputAdornment from '@mui/material/InputAdornment';

const EASY_TO_SAY = 'easyToSay';
const EASY_TO_READ = 'easyToRead';
const ALL_CHARACTERS = 'allCharacters';

const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?/`~\\\'\"',
  easyToSay: 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', // No easily confused characters
  easyToRead: 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', // Excludes 0, O, 1, l, I, etc.
};

const UPPERCASE_LIST = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const LOWERCASE_LIST = [...'abcdefghijklmnopqrstuvwxyz'];
const NUMBER_LIST = [...'0123456789'];
const SYMBOL_LIST = [...'!@#$%^&*()-_=+[]{}|;:,.<>?/`~\\\'\"'];

function getFromCookieOrDefault(key, def) {
  try {
    const data = getCookie(key);
    if (data) return JSON.parse(data);
  } catch {}
  return def;
}

function generatePassword({ length, mode, uppercase, lowercase, numbers, symbols }) {
  let chars = '';
  if (mode === EASY_TO_SAY) {
    chars = CHAR_SETS.easyToSay;
  } else if (mode === EASY_TO_READ) {
    chars = CHAR_SETS.easyToRead;
    if (uppercase) chars += '';
    if (lowercase) chars += '';
  } else {
    if (uppercase) chars += CHAR_SETS.uppercase;
    if (lowercase) chars += CHAR_SETS.lowercase;
    if (numbers) chars += CHAR_SETS.numbers;
    if (symbols) chars += CHAR_SETS.symbols;
  }
  if (!chars) return '';
  let pwd = '';
  for (let i = 0; i < length; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
}

const PasswordGenerator = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [length, setLength] = useState(() => {
    const saved = getCookie('password_length');
    return saved ? Number(saved) : 24;
  });
  const [mode, setMode] = useState(ALL_CHARACTERS);
  const [uppercase, setUppercase] = useState(() => {
    const saved = getCookie('password_uppercase');
    return saved ? saved === 'true' : true;
  });
  const [lowercase, setLowercase] = useState(() => {
    const saved = getCookie('password_lowercase');
    return saved ? saved === 'true' : true;
  });
  const [numbers, setNumbers] = useState(() => {
    const saved = getCookie('password_numbers');
    return saved ? saved === 'true' : true;
  });
  const [symbols, setSymbols] = useState(() => {
    const saved = getCookie('password_symbols');
    return saved ? saved === 'true' : true;
  });
  const [password, setPassword] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [showSnackbar, setShowSnackbar] = useState(false);
  const passwordRef = useRef();
  const copyStatusTimeoutRef = useRef();
  const snackbarTimeoutRef = useRef();
  const isManualEditRef = useRef(false);

  // Per-type character selection
  const [selectedUppercase, setSelectedUppercase] = useState(() => getFromCookieOrDefault('password_selectedUppercase', UPPERCASE_LIST));
  const [selectedLowercase, setSelectedLowercase] = useState(() => getFromCookieOrDefault('password_selectedLowercase', LOWERCASE_LIST));
  const [selectedNumbers, setSelectedNumbers] = useState(() => getFromCookieOrDefault('password_selectedNumbers', NUMBER_LIST));
  const [selectedSymbols, setSelectedSymbols] = useState(() => getFromCookieOrDefault('password_selectedSymbols', SYMBOL_LIST));

  // Per-type count settings (dialog temp state)
  const [openSetting, setOpenSetting] = useState(false);
  const [charCountSetting, setCharCountSetting] = useState(() => {
    const saved = getFromCookieOrDefault('password_charCountSetting', null);
    return saved || { uppercase: '', lowercase: '', numbers: '', symbols: '' };
  });
  const [tempCharCountSetting, setTempCharCountSetting] = useState(charCountSetting);

  // Sync temp state when opening dialog
  const handleOpenSetting = () => {
    setTempCharCountSetting(charCountSetting);
    setOpenSetting(true);
  };
  // Do not save when closing dialog
  const handleCloseSetting = () => {
    setOpenSetting(false);
  };
  // Confirm and save
  const handleConfirmSetting = () => {
    setCharCountSetting(tempCharCountSetting);
    setCookie('password_charCountSetting', JSON.stringify(tempCharCountSetting));
    setOpenSetting(false);
  };

  // Sum occurrence counts for all checked types (temp or main state)
  const getTotalSetCount = (useTemp = false) => {
    const s = useTemp ? tempCharCountSetting : charCountSetting;
    let total = 0;
    if (uppercase && s.uppercase) total += parseInt(s.uppercase) || 0;
    if (lowercase && s.lowercase) total += parseInt(s.lowercase) || 0;
    if (numbers && s.numbers) total += parseInt(s.numbers) || 0;
    if (symbols && s.symbols) total += parseInt(s.symbols) || 0;
    return total;
  };

  // Whether all type count fields are filled with numbers > 0
  const isAllTypeCountSet = (() => {
    return (
      (uppercase ? charCountSetting.uppercase : '1') &&
      (lowercase ? charCountSetting.lowercase : '1') &&
      (numbers ? charCountSetting.numbers : '1') &&
      (symbols ? charCountSetting.symbols : '1') &&
      (!uppercase || parseInt(charCountSetting.uppercase) > 0) &&
      (!lowercase || parseInt(charCountSetting.lowercase) > 0) &&
      (!numbers || parseInt(charCountSetting.numbers) > 0) &&
      (!symbols || parseInt(charCountSetting.symbols) > 0)
    );
  })();

  // Min length logic for slider and input
  const minPasswordLength = (() => {
    const totalSet = getTotalSetCount();
    return totalSet > 0 ? totalSet : 1;
  })();

  // Max length logic for slider and input
  const maxPasswordLength = (() => {
    const totalSet = getTotalSetCount();
    if (isAllTypeCountSet && totalSet > 0) {
      return totalSet;
    }
    return 64;
  })();

  // Password length clamped between sum of counts and max
  React.useEffect(() => {
    const totalSet = getTotalSetCount();
    if (length < minPasswordLength) {
      setLength(minPasswordLength);
    } else if (length > maxPasswordLength) {
      setLength(maxPasswordLength);
    }
  }, [charCountSetting, uppercase, lowercase, numbers, symbols, minPasswordLength, maxPasswordLength]);

  // Dialog input disable logic
  const isTypeDisabled = type => {
    if (type === 'uppercase') return !uppercase;
    if (type === 'lowercase') return !lowercase;
    if (type === 'numbers') return !numbers;
    if (type === 'symbols') return !symbols;
    return false;
  };

  // Password generation: strict per-type counts
  const handleGenerate = () => {
    let chars = '';
    if (uppercase) chars += selectedUppercase.join('');
    if (lowercase) chars += selectedLowercase.join('');
    if (numbers) chars += selectedNumbers.join('');
    if (symbols) chars += selectedSymbols.join('');
    if (!chars) return setPassword('');
    // Check if all types have count allocation
    const totalSet = getTotalSetCount();
    if (isAllTypeCountSet && totalSet > 0) {
      // Sync length on refresh
      if (length !== totalSet) setLength(totalSet);
      // Strict allocation: counts match settings; length equals sum
      const typeMap = {
        uppercase: selectedUppercase,
        lowercase: selectedLowercase,
        numbers: selectedNumbers,
        symbols: selectedSymbols
      };
      let pwdArr = [];
      // Allocate set types first
      ['uppercase','lowercase','numbers','symbols'].forEach(key => {
        if (!isTypeDisabled(key)) {
          let count = charCountSetting[key] ? parseInt(charCountSetting[key]) : 0;
          if (count < 0) count = 0;
          for (let i = 0; i < count; i++) {
            const arr = typeMap[key];
            if (arr.length > 0) pwdArr.push(arr[Math.floor(Math.random() * arr.length)]);
          }
        }
      });
      // Shuffle
      for (let i = pwdArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pwdArr[i], pwdArr[j]] = [pwdArr[j], pwdArr[i]];
      }
      setPassword(pwdArr.join(''));
      return;
    }
    // Default logic
    let pwdArr = [];
    // Allocate set types first
    let remain = length;
    ['uppercase','lowercase','numbers','symbols'].forEach(key => {
      if (!isTypeDisabled(key)) {
        let count = charCountSetting[key] ? parseInt(charCountSetting[key]) : 0;
        if (count < 0) count = 0;
        if (count > remain) count = remain;
        for (let i = 0; i < count; i++) {
          const arr = {
            uppercase: selectedUppercase,
            lowercase: selectedLowercase,
            numbers: selectedNumbers,
            symbols: selectedSymbols
          }[key];
          if (arr.length > 0) pwdArr.push(arr[Math.floor(Math.random() * arr.length)]);
        }
        remain -= count;
      }
    });
    // Fill remainder from unset types only
    let allPool = '';
    if (uppercase && !charCountSetting.uppercase) allPool += selectedUppercase.join('');
    if (lowercase && !charCountSetting.lowercase) allPool += selectedLowercase.join('');
    if (numbers && !charCountSetting.numbers) allPool += selectedNumbers.join('');
    if (symbols && !charCountSetting.symbols) allPool += selectedSymbols.join('');
    for (let i = 0; i < remain; i++) {
      pwdArr.push(allPool.charAt(Math.floor(Math.random() * allPool.length)));
    }
    // Shuffle
    for (let i = pwdArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pwdArr[i], pwdArr[j]] = [pwdArr[j], pwdArr[i]];
    }
    setPassword(pwdArr.join(''));
  };

  React.useEffect(() => {
    if (!isManualEditRef.current) {
      handleGenerate();
    }
    isManualEditRef.current = false;
    // eslint-disable-next-line
  }, [length, mode, uppercase, lowercase, numbers, symbols, selectedUppercase, selectedLowercase, selectedNumbers, selectedSymbols, charCountSetting]);

  React.useEffect(() => {
    setCookie('password_length', length);
  }, [length]);
  React.useEffect(() => {
    setCookie('password_uppercase', uppercase);
  }, [uppercase]);
  React.useEffect(() => {
    setCookie('password_lowercase', lowercase);
  }, [lowercase]);
  React.useEffect(() => {
    setCookie('password_numbers', numbers);
  }, [numbers]);
  React.useEffect(() => {
    setCookie('password_symbols', symbols);
  }, [symbols]);
  React.useEffect(() => {
    setCookie('password_selectedUppercase', JSON.stringify(selectedUppercase));
  }, [selectedUppercase]);
  React.useEffect(() => {
    setCookie('password_selectedLowercase', JSON.stringify(selectedLowercase));
  }, [selectedLowercase]);
  React.useEffect(() => {
    setCookie('password_selectedNumbers', JSON.stringify(selectedNumbers));
  }, [selectedNumbers]);
  React.useEffect(() => {
    setCookie('password_selectedSymbols', JSON.stringify(selectedSymbols));
  }, [selectedSymbols]);

  function handleCopy(isButton = false) {
    // Clear related timers before copy
    if (copyStatusTimeoutRef.current) {
      clearTimeout(copyStatusTimeoutRef.current);
      copyStatusTimeoutRef.current = null;
    }
    if (snackbarTimeoutRef.current) {
      clearTimeout(snackbarTimeoutRef.current);
      snackbarTimeoutRef.current = null;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(password)
        .then(() => {
          if (isButton || isMobile) {
            setCopyStatus('success');
            setShowSnackbar(true);
            snackbarTimeoutRef.current = setTimeout(() => {
              setShowSnackbar(false);
              copyStatusTimeoutRef.current = setTimeout(() => {
                setCopyStatus('');
              }, 200);
            }, 2000);
          } else {
            setCopyStatus('success');
            copyStatusTimeoutRef.current = setTimeout(() => setCopyStatus(''), 2000);
          }
        })
        .catch(() => {
          if (isButton || isMobile) {
            setCopyStatus('fail');
            setShowSnackbar(true);
            snackbarTimeoutRef.current = setTimeout(() => {
              setShowSnackbar(false);
              copyStatusTimeoutRef.current = setTimeout(() => {
                setCopyStatus('');
              }, 200);
            }, 2000);
          } else {
            setCopyStatus('fail');
            copyStatusTimeoutRef.current = setTimeout(() => setCopyStatus(''), 2000);
          }
        });
    } else {
      if (isButton || isMobile) {
        setCopyStatus('fail');
        setShowSnackbar(true);
        snackbarTimeoutRef.current = setTimeout(() => {
          setShowSnackbar(false);
          copyStatusTimeoutRef.current = setTimeout(() => {
            setCopyStatus('');
          }, 200);
        }, 2000);
      } else {
        setCopyStatus('fail');
        copyStatusTimeoutRef.current = setTimeout(() => setCopyStatus(''), 2000);
      }
    }
  }

  function handleModeChange(e) {
    setMode(e.target.value);
    // Adjust character types when switching mode
    if (e.target.value === EASY_TO_SAY) {
      setUppercase(true); setLowercase(true); setNumbers(true); setSymbols(false);
    } else if (e.target.value === EASY_TO_READ) {
      setUppercase(true); setLowercase(true); setNumbers(false); setSymbols(false);
    } else {
      setUppercase(true); setLowercase(true); setNumbers(true); setSymbols(true);
    }
  }

  // Ensure at least one character type is selected
  function handleCheckboxChange(type, setter, value) {
    const total = [uppercase, lowercase, numbers, symbols].filter(Boolean).length;
    if (total === 1 && !value) return; // Cannot uncheck when only one remains
    setter(value);
  }

  // Multi-select dropdown renderer
  const renderSelect = (type, label, options, selected, setSelected, width = 140, menuWidth = 400, disabled = false) => (
    <Box sx={{ minWidth: width, maxWidth: width, width: width }}>
      <Select
        multiple
        fullWidth
        value={selected}
        onChange={e => {
          if (disabled) return;
          const value = e.target.value;
          if (value.length === 0) return;
          setSelected(value);
        }}
        renderValue={selected => selected.join(' ')}
        size="small"
        disabled={disabled}
        sx={{
          background: disabled
            ? (theme.palette.mode === 'dark' ? '#444' : '#f0f0f0')
            : (theme.palette.mode === 'dark' ? '#23272e' : '#fff'),
          color: disabled ? theme.palette.text.disabled : theme.palette.text.primary,
          minWidth: width, maxWidth: width, width: width,
        }}
        MenuProps={{
          PaperProps: {
            style: {
              maxHeight: 800,
              minWidth: menuWidth,
              maxWidth: menuWidth,
              width: menuWidth,
            },
          },
          MenuListProps: {
            sx: {
              display: 'flex',
              flexWrap: 'wrap',
              maxWidth: menuWidth,
              '& .MuiMenuItem-root': {
                width: '25%',
                minWidth: 0,
                boxSizing: 'border-box',
              },
            },
          },
        }}
      >
        {options.map(char => (
          <MenuItem key={char} value={char} disabled={selected.length === 1 && selected.includes(char) || disabled}>
            <Checkbox checked={selected.includes(char)} disabled={disabled} />
            <ListItemText primary={char} />
          </MenuItem>
        ))}
      </Select>
    </Box>
  );

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: isMobile ? '100%' : '800px', mx: 'auto' }}>
      {/* Title section */}
      {isMobile ? (
        <Typography variant="h5" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
          {t('password.title')}
        </Typography>
      ) : (
        <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
          {t('password.title')}
        </Typography>
      )}
      {/* Password display */}
      <Paper elevation={3} sx={{
        p: isMobile ? 2 : 3,
        mb: 3,
        position: 'relative',
        minHeight: isMobile ? 90 : undefined,
      }}>
        <Box sx={{
          display: isMobile ? 'block' : 'flex',
          alignItems: 'center',
          width: '100%',
          position: 'relative',
        }}>
          <Box sx={{
            flex: 1,
            minWidth: 0,
            position: 'relative',
          }} ref={passwordRef}>
            <TextField
              value={password}
              onChange={e => {
                setPassword(e.target.value);
                setLength(e.target.value.length);
                isManualEditRef.current = true;
              }}
              variant="standard"
              fullWidth
              multiline
              minRows={1}
              maxRows={4}
              InputProps={{
                disableUnderline: true,
                style: {
                  fontFamily: 'Fira Mono, JetBrains Mono, Source Code Pro, Consolas, Menlo, Courier New, monospace',
                  fontWeight: 400,
                  fontSize: isMobile ? 18 : 22,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all',
                  overflowX: 'hidden',
                  overflowY: 'auto',
                  padding: 0,
                  background: 'transparent',
                  WebkitOverflowScrolling: 'touch',
                  scrollbarWidth: 'auto',
                  msOverflowStyle: 'auto',
                  letterSpacing: 0,
                  minWidth: 0,
                  maxWidth: '100%',
                },
                inputProps: {
                  style: {
                    fontFamily: 'Fira Mono, JetBrains Mono, Source Code Pro, Consolas, Menlo, Courier New, monospace',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    overflowX: 'hidden',
                    overflowY: 'auto',
                    padding: 0,
                    background: 'transparent',
                    WebkitOverflowScrolling: 'touch',
                    scrollbarWidth: 'auto',
                    msOverflowStyle: 'auto',
                    letterSpacing: 0,
                    minWidth: 0,
                    maxWidth: '100%',
                  },
                  spellCheck: false,
                  autoComplete: 'off',
                  readOnly: false,
                },
              }}
              sx={{
                '& input, & textarea': {
                  fontFamily: 'Fira Mono, JetBrains Mono, Source Code Pro, Consolas, Menlo, Courier New, monospace',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all',
                  overflowX: 'hidden',
                  overflowY: 'auto',
                  padding: 0,
                  background: 'transparent',
                  WebkitOverflowScrolling: 'touch',
                  scrollbarWidth: 'auto',
                  msOverflowStyle: 'auto',
                  letterSpacing: 0,
                  minWidth: 0,
                  maxWidth: '100%',
                },
              }}
            />
          </Box>
          {/* Desktop: icons inline with password; mobile: separate row */}
          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', ml: 0, zIndex: 2, position: 'relative' }}>
              <Tooltip title={
                copyStatus === 'success'
                  ? t('password.copySuccess')
                  : (copyStatus === 'fail' ? t('password.copyFail') : t('password.copy'))
              }>
                <IconButton onClick={() => handleCopy(false)} color="primary">
                  <ContentCopyIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title={t('password.refresh')}>
                <IconButton onClick={handleGenerate} color="primary">
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>
        {isMobile ? (
          <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
            <Tooltip title={t('password.copy')}>
              <IconButton onClick={() => handleCopy(false)} color="primary" size="medium">
                <ContentCopyIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('password.refresh')}>
              <IconButton onClick={handleGenerate} color="primary" size="medium">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        ) : null}
      </Paper>

      {/* Customization options */}
      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 3, position: 'relative' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h5">{t('password.customize')}</Typography>
          <IconButton onClick={handleOpenSetting} sx={{ color: theme.palette.mode === 'dark' ? '#fff' : '#1976d2', border: '1px solid', borderColor: theme.palette.mode === 'dark' ? '#444' : '#ddd', bgcolor: theme.palette.mode === 'dark' ? '#23272e' : '#fff', ml: 1 }}>
            <SettingsIcon />
          </IconButton>
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>{t('password.length')}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TextField
              type="number"
              size="small"
              value={length}
              onChange={e => {
                let inputVal = Number(e.target.value);
                if (isAllTypeCountSet && inputVal > maxPasswordLength) inputVal = maxPasswordLength;
                if (inputVal < minPasswordLength) inputVal = minPasswordLength;
                setLength(inputVal);
                if (password.length !== inputVal) {
                  setPassword(password.slice(0, inputVal));
                }
              }}
              slotProps={{ htmlInput: { min: minPasswordLength, max: maxPasswordLength } }}
              sx={{ width: 80 }}
            />
            <Slider
              min={1}
              max={64}
              value={length}
              onChange={(_, v) => {
                let sliderVal = v;
                if (isAllTypeCountSet && sliderVal > maxPasswordLength) sliderVal = maxPasswordLength;
                if (sliderVal < minPasswordLength) sliderVal = minPasswordLength;
                setLength(sliderVal);
                if (password.length !== sliderVal) {
                  setPassword(password.slice(0, sliderVal));
                }
              }}
              valueLabelDisplay="auto"
              sx={{ flex: 1 }}
            />
          </Box>
        </Box>
        <Box>
          {/* Checkbox + select pairs; disabled/greyed when unchecked */}
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: isMobile ? 1 : 2, justifyContent: isMobile ? 'flex-start' : 'center', mt: 1, mb: 2, flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
            {/* Uppercase */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 140, maxWidth: 140, width: 140, mb: isMobile ? 1 : 0 }}>
              <FormControlLabel control={<Checkbox checked={uppercase} onChange={e => handleCheckboxChange('uppercase', setUppercase, e.target.checked)} />} label={t('password.uppercase')} sx={{ mb: 0.5, ml: 0 }} />
              {renderSelect('uppercase', '', UPPERCASE_LIST, selectedUppercase, setSelectedUppercase, 140, 400, !uppercase)}
            </Box>
            {/* Lowercase */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 140, maxWidth: 140, width: 140, mb: isMobile ? 1 : 0 }}>
              <FormControlLabel control={<Checkbox checked={lowercase} onChange={e => handleCheckboxChange('lowercase', setLowercase, e.target.checked)} />} label={t('password.lowercase')} sx={{ mb: 0.5, ml: 0 }} />
              {renderSelect('lowercase', '', LOWERCASE_LIST, selectedLowercase, setSelectedLowercase, 140, 400, !lowercase)}
            </Box>
            {/* Numbers */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 140, maxWidth: 140, width: 140, mb: isMobile ? 1 : 0 }}>
              <FormControlLabel control={<Checkbox checked={numbers} onChange={e => handleCheckboxChange('numbers', setNumbers, e.target.checked)} />} label={t('password.numbers')} sx={{ mb: 0.5, ml: 0 }} />
              {renderSelect('numbers', '', NUMBER_LIST, selectedNumbers, setSelectedNumbers, 140, 400, !numbers)}
            </Box>
            {/* Symbols */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 140, maxWidth: 140, width: 140, mb: isMobile ? 1 : 0 }}>
              <FormControlLabel control={<Checkbox checked={symbols} onChange={e => handleCheckboxChange('symbols', setSymbols, e.target.checked)} />} label={t('password.symbols')} sx={{ mb: 0.5, ml: 0 }} />
              {renderSelect('symbols', '', SYMBOL_LIST, selectedSymbols, setSelectedSymbols, 140, 400, !symbols)}
            </Box>
          </Box>
        </Box>
        {/* Settings dialog */}
        <Dialog open={openSetting} onClose={handleCloseSetting} maxWidth="xs" fullWidth>
          <DialogTitle>{t('password.settingTitle')}</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                label={t('password.uppercase')}
                type="number"
                size="small"
                value={tempCharCountSetting.uppercase}
                onChange={e => {
                  let v = e.target.value.replace(/[^\d]/g, '');
                  if (v === '0') v = '';
                  setTempCharCountSetting(s => ({ ...s, uppercase: v }));
                }}
                InputProps={{ min: 1, endAdornment: <InputAdornment position="end">{t('password.countUnit')}</InputAdornment> }}
                fullWidth
                disabled={isTypeDisabled('uppercase')}
                sx={isTypeDisabled('uppercase') ? {
                  background: theme => theme.palette.mode === 'dark' ? '#2a2a2a' : '#f0f0f0',
                  '& .MuiInputBase-input.Mui-disabled': {
                    color: theme => theme.palette.text.disabled,
                    WebkitTextFillColor: theme => theme.palette.text.disabled,
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme => theme.palette.mode === 'dark' ? '#555' : theme.palette.divider,
                  }
                } : {}}
              />
              <TextField
                label={t('password.lowercase')}
                type="number"
                size="small"
                value={tempCharCountSetting.lowercase}
                onChange={e => {
                  let v = e.target.value.replace(/[^\d]/g, '');
                  if (v === '0') v = '';
                  setTempCharCountSetting(s => ({ ...s, lowercase: v }));
                }}
                InputProps={{ min: 1, endAdornment: <InputAdornment position="end">{t('password.countUnit')}</InputAdornment> }}
                fullWidth
                disabled={isTypeDisabled('lowercase')}
                sx={isTypeDisabled('lowercase') ? {
                  background: theme => theme.palette.mode === 'dark' ? '#2a2a2a' : '#f0f0f0',
                  '& .MuiInputBase-input.Mui-disabled': {
                    color: theme => theme.palette.text.disabled,
                    WebkitTextFillColor: theme => theme.palette.text.disabled,
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme => theme.palette.mode === 'dark' ? '#555' : theme.palette.divider,
                  }
                } : {}}
              />
              <TextField
                label={t('password.numbers')}
                type="number"
                size="small"
                value={tempCharCountSetting.numbers}
                onChange={e => {
                  let v = e.target.value.replace(/[^\d]/g, '');
                  if (v === '0') v = '';
                  setTempCharCountSetting(s => ({ ...s, numbers: v }));
                }}
                InputProps={{ min: 1, endAdornment: <InputAdornment position="end">{t('password.countUnit')}</InputAdornment> }}
                fullWidth
                disabled={isTypeDisabled('numbers')}
                sx={isTypeDisabled('numbers') ? {
                  background: theme => theme.palette.mode === 'dark' ? '#2a2a2a' : '#f0f0f0',
                  '& .MuiInputBase-input.Mui-disabled': {
                    color: theme => theme.palette.text.disabled,
                    WebkitTextFillColor: theme => theme.palette.text.disabled,
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme => theme.palette.mode === 'dark' ? '#555' : theme.palette.divider,
                  }
                } : {}}
              />
              <TextField
                label={t('password.symbols')}
                type="number"
                size="small"
                value={tempCharCountSetting.symbols}
                onChange={e => {
                  let v = e.target.value.replace(/[^\d]/g, '');
                  if (v === '0') v = '';
                  setTempCharCountSetting(s => ({ ...s, symbols: v }));
                }}
                InputProps={{ min: 1, endAdornment: <InputAdornment position="end">{t('password.countUnit')}</InputAdornment> }}
                fullWidth
                disabled={isTypeDisabled('symbols')}
                sx={isTypeDisabled('symbols') ? {
                  background: theme => theme.palette.mode === 'dark' ? '#2a2a2a' : '#f0f0f0',
                  '& .MuiInputBase-input.Mui-disabled': {
                    color: theme => theme.palette.text.disabled,
                    WebkitTextFillColor: theme => theme.palette.text.disabled,
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme => theme.palette.mode === 'dark' ? '#555' : theme.palette.divider,
                  }
                } : {}}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseSetting}>{t('password.cancel')}</Button>
            <Button onClick={handleConfirmSetting} variant="contained">{t('password.confirm')}</Button>
          </DialogActions>
        </Dialog>
      </Paper>

      <Button
        fullWidth
        variant="contained"
        color="primary"
        size="large"
        sx={{ fontWeight: 600, fontSize: 18, py: 1.5, boxShadow: 'none', mt: 1 }}
        onClick={() => handleCopy(true)}
      >
        {t('password.copy')}
      </Button>
      <Snackbar
        open={showSnackbar}
        autoHideDuration={2000}
        onClose={() => setShowSnackbar(false)}
        message={copyStatus === 'success' ? t('password.copySuccess') : t('password.copyFail')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Container>
  );
};

export default PasswordGenerator; 