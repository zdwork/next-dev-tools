import React from 'react';
import { 
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import InfoIcon from '@mui/icons-material/Info';
import HomeIcon from '@mui/icons-material/Home';
import FeedbackIcon from '@mui/icons-material/Feedback';
import { useTranslation } from 'next-i18next/pages';
import { useFeedback, FeedbackBox } from './useFeedback';
import SideMenuHeader from './SideMenuHeader';
import { useRouter } from 'next/router';
import ListItemButton from '@mui/material/ListItemButton';
import { NAV_CATEGORIES } from '../navigationCategories';

const SideMenu = ({ onGoHome, onClose, activeCategory, onCategoryChange }) => {
  const { t } = useTranslation();
  const { showFeedback, setShowFeedback } = useFeedback();
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleHomeClick = () => {
    onGoHome();
    onClose?.();
  };

  const handleAboutClick = (e) => {
    e.preventDefault();
    router.push('/about', '/about', { locale: router.locale });
    onClose?.();
  };

  const handleCategoryClick = (catKey) => {
    if (onCategoryChange) onCategoryChange(catKey);
    if (router.pathname !== '/' && onGoHome) onGoHome();
    onClose?.();
  };

  return (
    <Box sx={{ 
      width: 260, 
      pt: 2,
      minHeight: '100vh',
      background: theme => theme.palette.mode === 'light' ? theme.palette.background.paper : '#1c1e21',
      display: 'flex',
      flexDirection: 'column',
      overflowX: 'hidden',
      boxSizing: 'border-box',
    }} role="presentation">
      <SideMenuHeader onHomeClick={handleHomeClick} />
      <List sx={{ mt: 1, flex: 1, background: 'transparent', minWidth: 0 }}>
        {isMobile && (
          <>
            <Box sx={{ px: 2, mb: 1 }}>
              <Typography
                variant="subtitle2"
                sx={{
                  color: theme => theme.palette.text.secondary,
                  fontWeight: 500,
                }}
              >
                {t('sideMenu.categories')}
              </Typography>
            </Box>
            {NAV_CATEGORIES.map(cat => {
              const isActive = router.pathname !== '/mcp' && activeCategory === cat.key;
              return (
                <ListItemButton
                  key={cat.key}
                  onClick={() => handleCategoryClick(cat.key)}
                  sx={{
                    borderRadius: 2,
                    mx: 1,
                    mb: 0.5,
                    minWidth: 0,
                    ...(isActive ? {
                      backgroundColor: theme => theme.palette.primary.main,
                      color: '#fff',
                      '&:hover': {
                        backgroundColor: theme => theme.palette.primary.dark,
                      },
                      '& .MuiListItemIcon-root': { color: '#fff' },
                      '& .MuiListItemText-primary': { color: '#fff' },
                    } : {
                      '&:hover': {
                        background: theme => theme.palette.mode === 'light' ? '#f3f4f6' : theme.palette.card.hover,
                      },
                    }),
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <cat.Icon sx={{ fontSize: '1rem', color: 'inherit' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={t(`category.${cat.key}`)}
                    primaryTypographyProps={{
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '1rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  />
                </ListItemButton>
              );
            })}
          </>
        )}
        <Box sx={{ px: 2, mb: 1, mt: isMobile ? 1.5 : 0 }}>
          <Typography 
            variant="subtitle2" 
            sx={{ 
              color: theme => theme.palette.text.secondary,
              fontWeight: 500,
            }}
          >
            {t('sideMenu.siteNavigation')}
          </Typography>
        </Box>
        <ListItem 
          onClick={handleHomeClick}
          sx={{
            borderRadius: 2,
            mx: 1,
            mb: 0.5,
            minWidth: 0,
            cursor: 'pointer',
            '&:hover': {
              background: theme => theme.palette.mode === 'light' ? '#f3f4f6' : theme.palette.card.hover,
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}><HomeIcon sx={{ color: theme => theme.palette.text.primary, fontSize: '1rem' }} /></ListItemIcon>
          <ListItemText 
            primary={t('sideMenu.home')} 
            primaryTypographyProps={{ 
              color: theme => theme.palette.text.primary, 
              fontWeight: 500, 
              fontSize: '1rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }} 
          />
        </ListItem>
        <ListItemButton
          onClick={handleAboutClick}
          sx={{
            borderRadius: 2,
            mx: 1,
            mb: 0.5,
            minWidth: 0,
            cursor: 'pointer',
            '&:hover': {
              background: theme => theme.palette.mode === 'light' ? '#f3f4f6' : theme.palette.card.hover,
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}><InfoIcon sx={{ color: theme => theme.palette.text.primary, fontSize: '1rem' }} /></ListItemIcon>
          <ListItemText 
            primary={t('sideMenu.about')} 
            primaryTypographyProps={{ 
              color: theme => theme.palette.text.primary, 
              fontWeight: 500, 
              fontSize: '1rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }} 
          />
        </ListItemButton>
      </List>
      <Box sx={{ p: 2, mt: 'auto' }}>
        <Typography 
          variant="subtitle2" 
          sx={{ 
            color: theme => theme.palette.text.secondary,
            mb: 1,
            fontWeight: 500,
          }}
        >
          {t('sideMenu.contact')}
        </Typography>
        <ListItem 
          onClick={() => setShowFeedback(true)}
          sx={{
            borderRadius: 2,
            mb: 0.5,
            minWidth: 0,
            cursor: 'pointer',
            '&:hover': {
              background: theme => theme.palette.mode === 'light' ? '#f3f4f6' : theme.palette.card.hover,
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}><FeedbackIcon sx={{ color: theme => theme.palette.text.primary, fontSize: '1rem' }} /></ListItemIcon>
          <ListItemText 
            primary={t('sideMenu.feedback')} 
            primaryTypographyProps={{ 
              color: theme => theme.palette.text.primary, 
              fontWeight: 500, 
              fontSize: '1rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }} 
          />
        </ListItem>
        <FeedbackBox open={showFeedback} onClose={() => setShowFeedback(false)} />
        <ListItem 
          component="a" 
          href="mailto:contact@error.cn"
          sx={{
            borderRadius: 2,
            mb: 0.5,
            minWidth: 0,
            '&:hover': {
              background: theme => theme.palette.mode === 'light' ? '#f3f4f6' : theme.palette.card.hover,
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}><EmailIcon sx={{ color: theme => theme.palette.text.primary, fontSize: '1rem' }} /></ListItemIcon>
          <ListItemText 
            primary="contact@error.cn" 
            primaryTypographyProps={{ 
              color: theme => theme.palette.text.primary, 
              fontWeight: 500, 
              fontSize: '1rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }} 
          />
        </ListItem>
      </Box>
    </Box>
  );
};

export default SideMenu; 