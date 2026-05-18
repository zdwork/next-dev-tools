import React from 'react';
import { Box, Card, CardContent, Typography, CardActionArea, IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next/pages';

/**
 * Draggable sortable module cards
 * @param {Object} props
 * @param {Array} modules - Module details (key, title, icon, etc.)
 * @param {Array} moduleOrder - Current module order
 * @param {Object} visibleModules - Per-module visibility
 * @param {string|null} lockedModule - Currently locked module
 * @param {Function} setPreferences - Update global preferences
 * @param {Function} handleLockToggle - Toggle module lock
 */
const DraggableModules = ({
  modules,
  moduleOrder,
  visibleModules,
  lockedModule,
  setPreferences,
  handleLockToggle,
  onOrderChange,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  // True when viewport is xs (mobile)
  const isMobile = useMediaQuery(theme => theme.breakpoints.down('sm'));

  // Render modules in order
  const orderedModules = (moduleOrder || []).map(key =>
    (modules || []).find(m => m.key === key)
  ).filter(Boolean);

  // Update order on drag end
  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const newOrder = Array.from(moduleOrder);
    const [removed] = newOrder.splice(result.source.index, 1);
    newOrder.splice(result.destination.index, 0, removed);
    if (onOrderChange) {
      onOrderChange(newOrder);
    } else {
      setPreferences(prev => ({
        ...prev,
        moduleOrder: newOrder,
      }));
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="modules-droppable" direction={isMobile ? 'vertical' : 'horizontal'}>
        {(provided) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            sx={{
              display: 'grid',
              gridTemplateColumns: isMobile
                ? '1fr'
                : 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 3,
              mt: 2,
              mb: 2,
            }}
          >
            {orderedModules
              .filter(route => visibleModules && visibleModules[route.key])
              .map((route, index) => (
                <Draggable key={route.key} draggableId={route.key} index={index}>
                  {(provided, snapshot) => (
                    <Card
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      sx={{
                        width: '100%',
                        height: '118px',
                        minHeight: '118px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-start',
                        position: 'relative',
                        boxShadow: snapshot.isDragging ? 6 : 2,
                        borderRadius: 2,
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'scale(1.02)' },
                        background: snapshot.isDragging ? '#f0f0f0' : undefined,
                      }}
                    >
                      <CardActionArea
                        onClick={() => router.replace(route.path)}
                        sx={{
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'stretch',
                          justifyContent: 'flex-start',
                          minHeight: 0,
                          width: '100%',
                        }}
                      >
                        <CardContent
                          sx={{
                            flex: 1,
                            pt: 1.25,
                            px: 1.5,
                            pb: 1,
                            minHeight: 0,
                            width: '100%',
                            boxSizing: 'border-box',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'stretch',
                            justifyContent: 'flex-start',
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'row',
                              flexWrap: 'nowrap',
                              alignItems: 'center',
                              justifyContent: 'flex-start',
                              gap: 1,
                              mb: 0.75,
                              width: '100%',
                              minWidth: 0,
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                '& svg': { display: 'block' },
                              }}
                            >
                              {route.icon}
                            </Box>
                            <Typography
                              variant="h6"
                              component="h2"
                              noWrap
                              sx={{
                                flex: 1,
                                minWidth: 0,
                                textAlign: 'left',
                                fontSize: '1rem',
                                lineHeight: 1.25,
                              }}
                            >
                              {route.title}
                            </Typography>
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{
                              textAlign: 'left',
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
                            {route.description}
                          </Typography>
                        </CardContent>
                      </CardActionArea>
                      {/* Drag handle and lock/unlock buttons */}
                      <Box sx={{ position: 'absolute', bottom: 6, right: 8, zIndex: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {/* Drag handle IconButton, same style as lock button */}
                        <Tooltip title={t('home.dragTip') || '拖动排序'}>
                          <IconButton
                            {...provided.dragHandleProps}
                            tabIndex={-1}
                            sx={{}}
                          >
                            <DragIndicatorIcon 
                              fontSize="medium"
                              sx={theme => ({
                                color: snapshot.isDragging
                                  ? theme.palette.primary.main
                                  : (theme.palette.mode === 'light' ? theme.palette.action.active : theme.palette.text.primary),
                              })}
                            />
                          </IconButton>
                        </Tooltip>
                        {route.isExternal ? (
                          <Tooltip title={t('home.externalLink') || '外部链接'}>
                            <IconButton
                              onClick={(e) => {
                                e.stopPropagation();
                                router.replace(route.path);
                              }}
                              sx={{}}
                            >
                              <OpenInNewIcon fontSize="medium" />
                            </IconButton>
                          </Tooltip>
                        ) : (
                          <Tooltip title={lockedModule === route.key ? t('home.unlockTip') : t('home.lockTip')}>
                            <IconButton
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLockToggle(route.key);
                              }}
                              color={lockedModule === route.key ? 'primary' : 'default'}
                            >
                              {lockedModule === route.key ? <LockIcon /> : <LockOpenIcon />}
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </Card>
                  )}
                </Draggable>
              ))}
            {provided.placeholder}
          </Box>
        )}
      </Droppable>
    </DragDropContext>
  );
};

export default DraggableModules; 