import React from 'react';
import { 
  Popover,
  List,
  ListItem,
  ListItemButton,
  Box,
  Typography,
  Paper,
  useMediaQuery,
  useTheme,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'next-i18next/pages';
import { useRouter } from 'next/router';

const ModuleNavigator = ({ 
  open, 
  onClose,
  anchorEl,
  modules, 
  moduleOrder, 
  visibleModules,
  staticPosition = false,
  isMobile = false
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Visible modules in order
  const getOrderedVisibleModules = () => {
    if (!modules || !moduleOrder || !visibleModules) return [];
    
    return moduleOrder
      .map(key => modules.find(m => m.key === key))
      .filter(module => module && visibleModules[module.key]);
  };

  const handleModuleClick = (module, event) => {
    // Blur the clicked element immediately
    if (event?.target) {
      event.target.blur();
    }
    // Blur any focused element in the popover
    if (document.activeElement) {
      document.activeElement.blur();
    }
    
    // Close popover first to avoid aria-hidden warnings
    if (onClose) {
      onClose();
    }
    // Navigate after popover close animation
    setTimeout(() => {
      router.push(module.path);
    }, 50);
  };

  const handleCloseClick = (event) => {
    // Blur focus to avoid aria-hidden warnings
    if (event?.target) {
      event.target.blur();
    }
    if (document.activeElement) {
      document.activeElement.blur();
    }
    if (onClose) {
      onClose();
    }
  };

  // Custom close — mobile: close button only
  const handlePopoverClose = (event, reason) => {
    // Mobile: disable backdrop/escape close
    if (isMobile && (reason === 'backdropClick' || reason === 'escapeKeyDown')) {
      return;
    }
    
    // Close on desktop or explicit close
    if (onClose) {
      onClose();
    }
  };

  const orderedVisibleModules = getOrderedVisibleModules();

  // Render popover content
  const renderContent = () => (
    <Paper sx={{ 
      p: 1,
      minWidth: isSmallScreen ? '90vw' : 320,
      maxWidth: isSmallScreen ? '90vw' : 400,
      maxHeight: isSmallScreen ? '80vh' : 'calc(100vh - 80px)',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: theme.shadows[8],
    }}>
      <Box sx={{ p: 1, pb: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <Typography variant="h6" component="h2" sx={{ fontSize: '1rem', fontWeight: 600 }}>
          {t('moduleNav.title')}
        </Typography>
        {/* Close button on mobile or non-static mode */}
        {(isMobile || !staticPosition) && (
          <IconButton
            size="small"
            onClick={handleCloseClick}
            sx={{
              width: 24,
              height: 24,
              color: 'text.secondary',
              '&:hover': {
                color: 'text.primary',
                backgroundColor: 'action.hover',
              }
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        )}
      </Box>
      
      {orderedVisibleModules.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 3, px: 2 }}>
          <Typography color="text.secondary" variant="body2">
            {t('moduleNav.noModules')}
          </Typography>
        </Box>
      ) : (
        <List sx={{
          pt: 1,
          pb: 0,
          overflowY: 'auto',
          flex: 1,
          '&::-webkit-scrollbar': {
            width: 4,
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)',
            borderRadius: 2,
          },
        }}>
          {orderedVisibleModules.map((module, index) => (
            <ListItem key={module.key} disablePadding>
              <ListItemButton
                onClick={(event) => handleModuleClick(module, event)}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  py: 1,
                  alignItems: 'flex-start',
                  flexDirection: 'column',
                  gap: 0.5,
                  '&:hover': {
                    backgroundColor: theme => theme.palette.action.hover,
                  },
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    width: '100%',
                    minWidth: 0,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 36,
                      flexShrink: 0,
                      '& svg': { display: 'block' },
                    }}
                  >
                    {module.icon}
                  </Box>
                  <Typography
                    variant="body1"
                    fontWeight={500}
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {module.title}
                  </Typography>
                </Box>
                {module.description ? (
                  <Typography
                    variant="body2"
                    sx={{
                      width: '100%',
                      pl: 'calc(36px + 12px)',
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      fontSize: '0.8125rem',
                      lineHeight: 1.35,
                      color: theme =>
                        theme.palette.mode === 'light'
                          ? theme.palette.grey[600]
                          : theme.palette.grey[400],
                    }}
                  >
                    {module.description}
                  </Typography>
                ) : null}
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );

  // Static mode: return content directly
  if (staticPosition) {
    return renderContent();
  }

  // Otherwise wrap in Popover
  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={handlePopoverClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'center',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'center',
      }}
      PaperProps={{
        sx: {
          mt: 1,
          minWidth: isSmallScreen ? '90vw' : 320,
          maxWidth: isSmallScreen ? '90vw' : 400,
          maxHeight: isSmallScreen ? '80vh' : 'calc(100vh - 80px)',
          overflow: 'hidden',
          boxShadow: theme.shadows[8],
        }
      }}
      disableRestoreFocus
      disableAutoFocus
      disableEnforceFocus
      disableScrollLock
      hideBackdrop={false}
      slotProps={{
        paper: {
          elevation: 8,
        }
      }}
    >
      {renderContent()}
    </Popover>
  );
};

export default ModuleNavigator; 