import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Box,
  List,
  ListItem,
  Switch,
  Typography,
  Button,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'next-i18next/pages';
import Tooltip from '@mui/material/Tooltip';
import { setCookie, getCookie } from '../utils/cookie';

// Minimal sidebar icon with dark mode support
const SidebarMinimalIcon = (props) => {
  const theme = useTheme();
  const color = theme.palette.mode === 'dark' ? theme.palette.common.white : '#666';
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="4" stroke={color} strokeWidth="1.5" fill="none" />
      <rect x="7" y="7" width="4" height="1.5" rx="0.75" fill={color} />
      <rect x="7" y="11" width="4" height="1.5" rx="0.75" fill={color} />
      <rect x="7" y="15" width="4" height="1.5" rx="0.75" fill={color} />
    </svg>
  );
};

const ModuleSettings = ({ modules, visibleModules, onModuleToggle, onToggleAll }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const panelRef = useRef(null);
  const animationRef = useRef(null);
  const autoCollapseTimerRef = useRef(null);

  // Declare all hooks first
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = getCookie('moduleSettingsCollapsed');
      if (saved === 'true') setCollapsed(true);
      if (saved === 'false') setCollapsed(false);
    }
    setReady(true); // State synced
  }, []);

  useEffect(() => {
    // localStorage.setItem('moduleSettingsCollapsed', collapsed);
    setCookie('moduleSettingsCollapsed', collapsed);
  }, [collapsed]);

  // Animate panel via transform translate
  const animateTranslate = useCallback((startX, endX, duration = 300) => {
    if (!panelRef.current) return;
    
    const startTime = performance.now();
    const element = panelRef.current;
    
    // Cancel previous animation
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // easeInOut easing
      const easeInOut = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      const currentX = startX + (endX - startX) * easeInOut;
      element.style.transform = `translateX(${currentX}px)`;
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };
    
    animationRef.current = requestAnimationFrame(animate);
  }, []);

  // Toggle collapse (useCallback avoids extra re-renders)
  const handleToggleCollapse = useCallback(() => {
    // Clear auto-collapse timer on manual toggle
    if (autoCollapseTimerRef.current) {
      clearTimeout(autoCollapseTimerRef.current);
      autoCollapseTimerRef.current = null;
    }
    const newCollapsed = !collapsed;
    
    // Run animation
    if (newCollapsed) {
      // Collapse: slide left
      animateTranslate(0, -320, 300);
    } else {
      // Expand: slide right to origin
      animateTranslate(-320, 0, 300);
    }
    
    setCollapsed(newCollapsed);
  }, [collapsed, animateTranslate]);

  useEffect(() => {
    // const autoCollapsed = localStorage.getItem('moduleSettingsAutoCollapsed');
    const autoCollapsed = getCookie('moduleSettingsAutoCollapsed');
    if (!autoCollapsed) {
      autoCollapseTimerRef.current = setTimeout(() => {
        handleToggleCollapse(); // Auto-collapse uses same logic as manual
        // localStorage.setItem('moduleSettingsCollapsed', 'true');
        // localStorage.setItem('moduleSettingsAutoCollapsed', 'true');
        setCookie('moduleSettingsCollapsed', 'true');
        setCookie('moduleSettingsAutoCollapsed', 'true');
      }, 3000);
    }
    return () => {
      if (autoCollapseTimerRef.current) {
        clearTimeout(autoCollapseTimerRef.current);
      }
    };
  }, [handleToggleCollapse]);

  // i18n tooltips (useMemo)
  const collapseTip = useMemo(() => t('moduleSettings.collapse'), [t]);
  const expandTip = useMemo(() => t('moduleSettings.expand'), [t]);

  // Initialize position
  const didMountRef = useRef(false);
  useEffect(() => {
    if (!panelRef.current) return;
    if (!ready) return; // Skip until state is synced
    if (!didMountRef.current) {
      // First mount: sync transform and height to avoid layout gap
      panelRef.current.style.transform = collapsed ? 'translateX(-320px)' : 'translateX(0)';
      panelRef.current.style.height = collapsed ? '0px' : '100%';
      didMountRef.current = true;
      return;
    }
    // Later toggles: animation only
    if (collapsed) {
      setTimeout(() => {
        if (panelRef.current) {
          panelRef.current.style.height = '0px';
        }
      }, 300);
    } else {
      panelRef.current.style.height = '100%';
    }
  }, [collapsed, ready]);

  if (!ready) return null;

  // Module list shared by desktop and mobile
  const settingsContent = (
    <>
      <Box sx={{ 
        mb: 3,
        pt: isMobile ? 2 : 4,
        px: 3,
        position: isMobile ? 'relative' : 'sticky',
        top: 0,
        background: theme => theme.palette.background.paper,
        zIndex: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
      }}>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ fontWeight: 700, fontSize: 20, color: theme => theme.palette.text.primary }}>
            {t('moduleSettings.title')}
          </Box>
          {onToggleAll && (
            <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
              <Button
                size="small"
                variant="text"
                onClick={() => onToggleAll(true)}
                sx={{ fontSize: '11px', py: 0, px: 0.75, minWidth: 0, height: '20px', lineHeight: 1 }}
              >
                {t('moduleSettings.enableAll')}
              </Button>
              <Box sx={{ width: '1px', background: theme => theme.palette.divider, alignSelf: 'stretch' }} />
              <Button
                size="small"
                variant="text"
                color="inherit"
                onClick={() => onToggleAll(false)}
                sx={{ fontSize: '11px', py: 0, px: 0.75, minWidth: 0, height: '20px', lineHeight: 1, color: theme => theme.palette.text.secondary }}
              >
                {t('moduleSettings.disableAll')}
              </Button>
            </Box>
          )}
        </Box>
        {isMobile && (
          <Box
            onClick={handleToggleCollapse}
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              '&:hover': {
                background: theme => theme.palette.card?.hover || theme.palette.action.hover,
              },
            }}
          >
            <SidebarMinimalIcon />
          </Box>
        )}
      </Box>
      <List sx={{ px: 3, pb: 4 }}>
        {modules.map((module) => (
          <ListItem key={module.key} disablePadding sx={{ py: 0.5 }}>
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                py: 0.5,
              }}
            >
              <Switch
                checked={visibleModules[module.key]}
                onChange={() => onModuleToggle(module.key)}
                color="primary"
                slotProps={{ input: { 'aria-label': module.title } }}
              />
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  minWidth: 0,
                  flex: 1,
                  color: theme => theme.palette.text.primary,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                    '& svg': { display: 'block' },
                  }}
                >
                  {module.icon}
                </Box>
                <Typography
                  component="span"
                  variant="body1"
                  sx={{
                    fontWeight: 500,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {module.title}
                </Typography>
              </Box>
            </Box>
          </ListItem>
        ))}
      </List>
    </>
  );

  // Mobile: compact collapsible row
  if (isMobile) {
    return (
      <Box
        sx={{
          width: '100%',
          background: theme => theme.palette.background.paper,
          borderBottom: theme => `1px solid ${theme.palette.divider}`,
          zIndex: 5,
        }}
      >
        {/* Collapsed: button row only */}
        {collapsed ? (
          <Box
            sx={{
              height: 48,
              display: 'flex',
              alignItems: 'center',
              px: 1,
            }}
          >
            <Tooltip title={expandTip} placement="right">
              <Box
                onClick={handleToggleCollapse}
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  '&:hover': {
                    background: theme => theme.palette.card?.hover || theme.palette.action.hover,
                  },
                }}
              >
                <SidebarMinimalIcon />
              </Box>
            </Tooltip>
            <Box sx={{ ml: 1, fontWeight: 600, fontSize: 14, color: theme => theme.palette.text.secondary }}>
              {t('moduleSettings.title')}
            </Box>
          </Box>
        ) : (
          <Box sx={{ overflowY: 'auto', maxHeight: '60vh' }}>
            {settingsContent}
          </Box>
        )}
      </Box>
    );
  }

  // Desktop: sticky sidebar
  return (
    <Box
      sx={{
        width: collapsed ? 40 : 320,
        position: 'sticky',
        top: 0,
        height: 'calc(100vh - 64px)',
        flexShrink: 0,
        transition: 'width 0.3s ease-in-out',
        zIndex: 5,
      }}
    >
      {/* Icon button — always visible */}
      <Box
        sx={{
          position: 'absolute',
          right: collapsed ? 0 : 8,
          top: 16,
          zIndex: 10,
          transition: 'right 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Tooltip title={collapsed ? expandTip : collapseTip} placement={collapsed ? 'right' : 'left'}>
          <Box
            onClick={handleToggleCollapse}
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              background: theme => theme.palette.background.paper,
              transition: 'background 0.2s',
              '&:hover': {
                background: theme => theme.palette.mode === 'light' ? theme.palette.card.hover : theme.palette.card.hover,
              },
            }}
          >
            <SidebarMinimalIcon />
          </Box>
        </Tooltip>
      </Box>

      {/* Content panel */}
      <Box
        sx={{
          width: 320,
          height: '100%',
          overflow: 'hidden',
          position: 'relative',
          pointerEvents: collapsed ? 'none' : 'auto',
        }}
      >
        <Box
          ref={panelRef}
          sx={{
            width: 320,
            background: theme => theme.palette.background.paper,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            boxSizing: 'border-box',
            height: '100%',
            overflowY: 'auto',
            overflowX: 'hidden',
            transform: collapsed ? 'translateX(-320px)' : 'translateX(0)',
            '&::-webkit-scrollbar': {
              width: 4,
            },
            '&::-webkit-scrollbar-track': {
              background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
              background: theme => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)',
              borderRadius: 2,
            },
          }}
        >
          {settingsContent}
        </Box>
      </Box>
    </Box>
  );
};

export default ModuleSettings; 