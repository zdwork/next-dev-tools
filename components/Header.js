import React, { useState, useRef, useCallback, useEffect } from 'react';
import { 
  AppBar,
  Toolbar,
  Box,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  Tooltip,
  useMediaQuery,
  useTheme,
  InputBase,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import GitHubIcon from '@mui/icons-material/GitHub';
import { useTranslation } from 'next-i18next/pages';
import { useRouter } from 'next/router';
import { setCookie } from '../utils/cookie';
import ModuleNavigator from './ModuleNavigator';
import { NAV_CATEGORIES } from './navigationCategories';

const Header = ({ 
  onMenuClick, 
  onGoHome, 
  onThemeToggle, 
  isDarkMode, 
  modules, 
  moduleOrder, 
  visibleModules,
  activeCategory,
  onCategoryChange,
}) => {
  const supportedLocales = ['zh', 'en'];
  const { i18n, t } = useTranslation();
  const currentLocale = supportedLocales.includes((i18n.language || '').split('-')[0])
    ? (i18n.language || '').split('-')[0]
    : 'zh';

  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [moduleNavOpen, setModuleNavOpen] = useState(false);
  const moduleNavRef = useRef(null);
  const touchStartRef = useRef(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);

  const searchResults = useCallback(() => {
    if (!searchQuery.trim() || !modules) return [];
    const q = searchQuery.toLowerCase().trim();
    return modules.filter(m =>
      m.title?.toLowerCase().includes(q) || m.description?.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [searchQuery, modules])();

  const handleSearchSelect = (path) => {
    router.push(path);
    setSearchQuery('');
    setSearchFocused(false);
    setSearchExpanded(false);
  };

  const handleSearchClear = () => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      setSearchQuery('');
      setSearchFocused(false);
      setSearchExpanded(false);
      searchInputRef.current?.blur();
    }
    if (e.key === 'Enter' && searchResults.length > 0) {
      handleSearchSelect(searchResults[0].path);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
        if (!searchQuery) setSearchExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchQuery]);

  const handleLanguageChange = (event) => {
    const newLocale = event.target.value;
    setCookie('NEXT_LOCALE', newLocale);
    router.push(router.asPath, router.asPath, { locale: newLocale });
  };

  const handleModuleNavTouchStart = (e) => {
    touchStartRef.current = true;
    if (isMobile) {
      setModuleNavOpen(true);
    }
    // Prevent mouse events immediately after touch
    setTimeout(() => {
      touchStartRef.current = false;
    }, 300);
  };

  const handleModuleNavClick = (e) => {
    // Skip click on touch devices to avoid duplicate firing
    if (touchStartRef.current) {
      return;
    }
    // Mobile: toggle on tap
    if (isMobile) {
      setModuleNavOpen(!moduleNavOpen);
    }
  };

  const githubLinkButton = (sx = {}) => (
    <Tooltip title={t('nav.github')}>
      <Box
        component="a"
        href="https://github.com/zdwork/next-dev-tools"
        target="_blank"
        rel="noopener noreferrer"
        sx={{
          flexShrink: 0,
          width: '32px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: theme => `1px solid ${theme.palette.appBar.border}`,
          background: theme => theme.palette.background.paper,
          borderRadius: 2,
          cursor: 'pointer',
          textDecoration: 'none',
          color: 'inherit',
          '&:hover': {
            background: theme => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(31, 35, 40, 0.0125)',
          },
          ...sx,
        }}
      >
        <GitHubIcon sx={{ fontSize: '20px', color: theme => theme.palette.text.primary }} />
      </Box>
    </Tooltip>
  );

  return (
    <AppBar 
      position="static" 
      sx={{ 
        backgroundColor: theme => theme.palette.appBar.background,
        boxShadow: 'none',
        borderBottom: theme => `1px solid ${theme.palette.appBar.border}`,
        height: '48px'
      }}
    >
      <Toolbar sx={{ 
        minHeight: '48px !important',
        ...(isMobile && {
          overflow: 'hidden',
          gap: 0.5,
          pl: 2,
          pr: 1,
        }),
      }}>
        <IconButton
          edge={isMobile ? false : 'start'}
          color="inherit"
          aria-label="menu"
          onClick={onMenuClick}
          sx={{ 
            flexShrink: 0,
            ml: isMobile ? 0 : undefined,
            mr: isMobile ? 1 : 2, 
            border: theme => `1px solid ${theme.palette.appBar.border}`, 
            background: theme => theme.palette.background.paper, 
            borderRadius: 2,
            width: '32px',
            height: '32px',
            '& .MuiSvgIcon-root': {
              fontSize: '20px'
            }
          }}
        >
          <MenuIcon sx={{ color: theme => theme.palette.text.primary }} />
        </IconButton>
        <Box
          onClick={onGoHome}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: isMobile ? 1 : 0,
            flexGrow: 0,
            width: isMobile ? 56 : 80,
            maxWidth: isMobile ? 56 : 80,
            minWidth: isMobile ? 28 : 80,
            height: 'auto',
            maxHeight: isMobile ? 20 : 28,
            aspectRatio: '80 / 28',
            mr: isMobile ? 0.5 : 1,
            cursor: 'pointer',
            transition: 'all 0.2s',
            position: 'relative',
            overflow: 'hidden',
            '&:hover': {
              opacity: 0.8
            },
            '& img': {
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            },
          }}
        >
          <img 
            src="/assets/images/logo.svg" 
            alt="Logo" 
            style={{ 
              width: '100%', 
              height: '100%',
              objectFit: 'contain',
              display: 'block',
            }} 
          />
        </Box>
        {/* <Box 
          onClick={onGoHome}
          sx={{ 
            fontWeight: 700, 
            fontSize: 14, 
            color: theme => theme.palette.text.primary, 
            letterSpacing: 1,
            cursor: 'pointer',
            '&:hover': {
              opacity: 0.8
            }
          }}
        >
          {t('nav.home')}
        </Box> */}
        {/* Category filter — desktop only; mobile uses side menu */}
        {!isMobile && (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              overflow: 'hidden',
              ml: 2,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'nowrap',
                overflowX: 'auto',
                gap: 0.75,
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
              }}
            >
              {NAV_CATEGORIES.map(cat => {
                const isHome = router.pathname === '/';
                const isActive = router.pathname !== '/mcp' && activeCategory === cat.key;
                return (
                  <Box
                    key={cat.key}
                    onClick={() => {
                      if (onCategoryChange) onCategoryChange(cat.key);
                      if (!isHome && onGoHome) onGoHome();
                    }}
                    sx={{
                      flexShrink: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      px: '10px',
                      height: '26px',
                      borderRadius: '6px',
                      border: '1px solid',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: isActive ? 700 : 400,
                      WebkitTapHighlightColor: 'transparent',
                      userSelect: 'none',
                      transition: 'background-color 0.15s, color 0.15s, border-color 0.15s',
                      ...(isActive ? {
                        backgroundColor: theme => theme.palette.primary.main,
                        borderColor: theme => theme.palette.primary.main,
                        color: '#fff',
                        '&:hover': {
                          backgroundColor: theme => theme.palette.primary.dark,
                          borderColor: theme => theme.palette.primary.dark,
                          color: '#fff',
                        },
                      } : {
                        backgroundColor: 'transparent',
                        borderColor: theme => theme.palette.divider,
                        color: theme => theme.palette.text.primary,
                        '&:hover': {
                          backgroundColor: theme => theme.palette.action.hover,
                          borderColor: theme => theme.palette.text.secondary,
                          color: theme => theme.palette.text.primary,
                        },
                      }),
                    }}
                  >
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      color: 'inherit',
                      '& svg': { fontSize: '15px' },
                    }}>
                      <cat.Icon sx={{ fontSize: 15 }} />
                    </Box>
                    {t(`category.${cat.key}`)}
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
        {isMobile && <Box sx={{ flex: 1 }} />}

        {/* Switch module button — tool pages only */}
        {router.pathname !== '/' && router.pathname !== '/mcp' && router.pathname !== '/about' && (
          <Box
            ref={moduleNavRef}
            onTouchStart={handleModuleNavTouchStart}
            onClick={handleModuleNavClick}
            sx={{
              mr: 2,
              position: 'relative',
              // Enable hover effects on non-mobile only
              ...(!isMobile && {
                '&:hover .module-navigator': {
                  display: 'block',
                },
                // Shrink bridge area to the minimal gap
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '32px', // Match button width exactly
                  height: '4px',  // Smaller height to reduce accidental triggers
                  background: 'transparent',
                  zIndex: 1,
                }
              })
            }}
          >
            <Box
              sx={{
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: theme => `1px solid ${theme.palette.appBar.border}`,
                background: theme => theme.palette.background.paper,
                borderRadius: 2,
                cursor: 'pointer',
                transition: 'background 0.2s ease',
                WebkitTapHighlightColor: 'transparent',
                '&:hover': {
                  background: theme => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(31, 35, 40, 0.0125)',
                }
              }}
            >
              <SwapHorizIcon sx={{ 
                fontSize: '20px',
                color: theme => theme.palette.text.primary
              }} />
            </Box>
            
            {/* Module nav via CSS hover — non-mobile only */}
            {!isMobile && (
              <Box
                className="module-navigator"
                sx={{
                  display: 'none',
                  position: 'absolute',
                  top: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  mt: 0.25, // Tighter spacing
                  zIndex: theme => theme.zIndex.tooltip + 1,
                  '&:hover': {
                    display: 'block',
                  }
                }}
              >
                <ModuleNavigator
                  open={true}
                  modules={modules}
                  moduleOrder={moduleOrder}
                  visibleModules={visibleModules}
                  staticPosition={true}
                />
              </Box>
            )}
          </Box>
        )}
        
        {/* MCP entry button */}
        <Box
            onClick={() => router.push('/mcp')}
            sx={{
              mr: isMobile ? 0.5 : 1.5,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              px: '10px',
              height: '26px',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background 0.15s, border-color 0.15s',
              userSelect: 'none',
              WebkitTapHighlightColor: 'transparent',
              ...(router.pathname === '/mcp' ? {
                background: theme => theme.palette.mode === 'dark' ? 'rgba(139,92,246,0.25)' : 'rgba(109,40,217,0.1)',
                border: theme => theme.palette.mode === 'dark' ? '1px solid rgba(167,139,250,0.7)' : '1px solid rgba(109,40,217,0.5)',
              } : {
                background: theme => theme.palette.mode === 'dark' ? 'rgba(139,92,246,0.1)' : 'rgba(109,40,217,0.06)',
                border: theme => theme.palette.mode === 'dark' ? '1px solid rgba(139,92,246,0.3)' : '1px solid rgba(109,40,217,0.22)',
                '&:hover': {
                  background: theme => theme.palette.mode === 'dark' ? 'rgba(139,92,246,0.18)' : 'rgba(109,40,217,0.1)',
                  borderColor: theme => theme.palette.mode === 'dark' ? 'rgba(167,139,250,0.5)' : 'rgba(109,40,217,0.4)',
                },
              }),
            }}
          >
            <Typography sx={{ fontSize: '12px', fontWeight: 700, color: theme => theme.palette.mode === 'dark' ? '#c4b5fd' : '#6d28d9', lineHeight: 1, letterSpacing: 0.3 }}>
              MCP
            </Typography>
        </Box>

        {/* Search box */}
        <Box
          ref={searchRef}
          sx={{
            mr: isMobile ? 0.5 : 1.5,
            flexShrink: 0,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {/* Mobile search icon button */}
          {isMobile && !searchExpanded ? (
            <Box
              onClick={() => {
                setSearchExpanded(true);
                setTimeout(() => searchInputRef.current?.focus(), 50);
              }}
              sx={{
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: theme => `1px solid ${theme.palette.appBar.border}`,
                background: theme => theme.palette.background.paper,
                borderRadius: 2,
                cursor: 'pointer',
                '&:hover': {
                  background: theme => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(31,35,40,0.0125)',
                }
              }}
            >
              <SearchIcon sx={{ fontSize: '18px', color: theme => theme.palette.text.secondary }} />
            </Box>
          ) : (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                border: theme => `1px solid ${searchFocused ? theme.palette.primary.main : theme.palette.appBar.border}`,
                background: theme => theme.palette.background.paper,
                borderRadius: 2,
                height: '32px',
                width: isMobile ? '160px' : (searchFocused ? '220px' : '160px'),
                transition: 'width 0.2s ease, border-color 0.2s ease',
                px: 1,
                gap: 0.5,
                overflow: 'hidden',
              }}
            >
              <SearchIcon sx={{ fontSize: '16px', color: theme => theme.palette.text.secondary, flexShrink: 0 }} />
              <InputBase
                inputRef={searchInputRef}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onKeyDown={handleSearchKeyDown}
                placeholder={t('nav.search') || '搜索工具...'}
                sx={{
                  flex: 1,
                  '& input': {
                    fontSize: '13px',
                    p: 0,
                    color: theme => theme.palette.text.primary,
                    '&::placeholder': {
                      color: theme => theme.palette.text.disabled,
                      opacity: 1,
                    }
                  }
                }}
              />
              {searchQuery && (
                <Box
                  onClick={handleSearchClear}
                  sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', flexShrink: 0 }}
                >
                  <ClearIcon sx={{ fontSize: '14px', color: theme => theme.palette.text.secondary }} />
                </Box>
              )}
              {isMobile && !searchQuery && (
                <Box
                  onClick={() => { setSearchExpanded(false); setSearchFocused(false); }}
                  sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', flexShrink: 0 }}
                >
                  <ClearIcon sx={{ fontSize: '14px', color: theme => theme.palette.text.secondary }} />
                </Box>
              )}
            </Box>
          )}

          {/* Search results dropdown */}
          {searchFocused && searchQuery && searchResults.length > 0 && (
            <Paper
              elevation={4}
              sx={{
                position: isMobile ? 'fixed' : 'absolute',
                top: isMobile ? '52px' : 'calc(100% + 4px)',
                right: isMobile ? '8px' : 0,
                left: isMobile ? '8px' : 'auto',
                width: isMobile ? 'auto' : '280px',
                zIndex: theme => theme.zIndex.tooltip + 2,
                borderRadius: 2,
                overflow: 'hidden',
                border: theme => `1px solid ${theme.palette.divider}`,
              }}
            >
              <List dense disablePadding>
                {searchResults.map((mod, idx) => (
                  <React.Fragment key={mod.key}>
                    {idx > 0 && <Divider />}
                    <ListItemButton
                      onClick={() => handleSearchSelect(mod.path)}
                      sx={{
                        py: 0.75,
                        px: 1.5,
                        cursor: 'pointer',
                        '&:hover': {
                          background: theme => theme.palette.action.hover,
                        }
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 32, color: theme => theme.palette.primary.main }}>
                        {mod.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '13px', lineHeight: 1.3 }}>
                            {mod.title}
                          </Typography>
                        }
                        secondary={
                          <Typography variant="caption" sx={{ fontSize: '11px', color: 'text.secondary', lineHeight: 1.2, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {mod.description}
                          </Typography>
                        }
                      />
                    </ListItemButton>
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          )}
          {searchFocused && searchQuery && searchResults.length === 0 && (
            <Paper
              elevation={4}
              sx={{
                position: isMobile ? 'fixed' : 'absolute',
                top: isMobile ? '52px' : 'calc(100% + 4px)',
                right: isMobile ? '8px' : 0,
                left: isMobile ? '8px' : 'auto',
                width: isMobile ? 'auto' : '220px',
                zIndex: theme => theme.zIndex.tooltip + 2,
                borderRadius: 2,
                border: theme => `1px solid ${theme.palette.divider}`,
                px: 2,
                py: 1.5,
              }}
            >
              <Typography variant="body2" sx={{ fontSize: '13px', color: 'text.secondary', textAlign: 'center' }}>
                {t('nav.noResults') || '未找到相关工具'}
              </Typography>
            </Paper>
          )}
        </Box>

        {githubLinkButton({ mr: isMobile ? 1 : 2 })}

        <Tooltip title={isDarkMode ? t('theme.switchToLight') : t('theme.switchToDark')}>
          <Box
            onClick={onThemeToggle}
            sx={{
              mr: isMobile ? 1 : 2,
              flexShrink: 0,
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: theme => `1px solid ${theme.palette.appBar.border}`,
              background: theme => theme.palette.background.paper,
              borderRadius: 2,
              cursor: 'pointer',
              '&:hover': {
                background: theme => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(31, 35, 40, 0.0125)',
              }
            }}
          >
            {isDarkMode ? (
              <Brightness7Icon sx={{ 
                fontSize: '20px',
                color: '#ffd700'
              }} />
            ) : (
              <Brightness4Icon sx={{ 
                fontSize: '20px',
                color: '#1f2328'
              }} />
            )}
          </Box>
        </Tooltip>
        <FormControl size="small" sx={{ minWidth: 90, flexShrink: 0 }}>
          <Select
            value={currentLocale}
            onChange={handleLanguageChange}
            sx={{
              background: theme => theme.palette.background.paper,
              '& .MuiSelect-select': {
                py: 0.8,
                fontSize: '14px'
              },
              '& .MuiOutlinedInput-notchedOutline': { border: 0 },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { border: 0 },
              '&.Mui-focused': { boxShadow: 'none' },
            }}
          >
            <MenuItem value="zh" sx={{ fontSize: '14px' }}>中文</MenuItem>
            <MenuItem value="en" sx={{ fontSize: '14px' }}>English</MenuItem>
          </Select>
        </FormControl>
      </Toolbar>
      
      {/* Mobile / click module nav popover */}
      <ModuleNavigator
        open={moduleNavOpen}
        onClose={() => setModuleNavOpen(false)}
        anchorEl={moduleNavRef.current}
        modules={modules}
        moduleOrder={moduleOrder}
        visibleModules={visibleModules}
        isMobile={isMobile}
      />
    </AppBar>
  );
};

export default Header; 