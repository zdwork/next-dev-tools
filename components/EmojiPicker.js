'use client';
import React, { useState, useMemo, useCallback } from 'react';
import {
  Container, Box, Typography, Paper, TextField, Button,
  Snackbar, Tooltip, Stack, Chip, InputAdornment
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const EMOJI_DATA = {
  Smileys: [
    { emoji: '😀', name: 'Grinning Face', cp: 'U+1F600' },
    { emoji: '😃', name: 'Grinning Face with Big Eyes', cp: 'U+1F603' },
    { emoji: '😄', name: 'Grinning Face with Smiling Eyes', cp: 'U+1F604' },
    { emoji: '😁', name: 'Beaming Face with Smiling Eyes', cp: 'U+1F601' },
    { emoji: '😆', name: 'Grinning Squinting Face', cp: 'U+1F606' },
    { emoji: '😅', name: 'Grinning Face with Sweat', cp: 'U+1F605' },
    { emoji: '🤣', name: 'Rolling on the Floor Laughing', cp: 'U+1F923' },
    { emoji: '😂', name: 'Face with Tears of Joy', cp: 'U+1F602' },
    { emoji: '🙂', name: 'Slightly Smiling Face', cp: 'U+1F642' },
    { emoji: '🙃', name: 'Upside-Down Face', cp: 'U+1F643' },
    { emoji: '😉', name: 'Winking Face', cp: 'U+1F609' },
    { emoji: '😊', name: 'Smiling Face with Smiling Eyes', cp: 'U+1F60A' },
    { emoji: '😇', name: 'Smiling Face with Halo', cp: 'U+1F607' },
    { emoji: '🥰', name: 'Smiling Face with Hearts', cp: 'U+1F970' },
    { emoji: '😍', name: 'Smiling Face with Heart-Eyes', cp: 'U+1F60D' },
    { emoji: '🤩', name: 'Star-Struck', cp: 'U+1F929' },
    { emoji: '😘', name: 'Face Blowing a Kiss', cp: 'U+1F618' },
    { emoji: '😗', name: 'Kissing Face', cp: 'U+1F617' },
    { emoji: '😚', name: 'Kissing Face with Closed Eyes', cp: 'U+1F61A' },
    { emoji: '😙', name: 'Kissing Face with Smiling Eyes', cp: 'U+1F619' },
    { emoji: '🥲', name: 'Smiling Face with Tear', cp: 'U+1F972' },
    { emoji: '😏', name: 'Smirking Face', cp: 'U+1F60F' },
    { emoji: '😒', name: 'Unamused Face', cp: 'U+1F612' },
    { emoji: '🙄', name: 'Face with Rolling Eyes', cp: 'U+1F644' },
  ],
  People: [
    { emoji: '👋', name: 'Waving Hand', cp: 'U+1F44B' },
    { emoji: '🤚', name: 'Raised Back of Hand', cp: 'U+1F91A' },
    { emoji: '🖐', name: 'Hand with Fingers Splayed', cp: 'U+1F590' },
    { emoji: '✋', name: 'Raised Hand', cp: 'U+270B' },
    { emoji: '🖖', name: 'Vulcan Salute', cp: 'U+1F596' },
    { emoji: '👌', name: 'OK Hand', cp: 'U+1F44C' },
    { emoji: '🤌', name: 'Pinched Fingers', cp: 'U+1F90C' },
    { emoji: '✌️', name: 'Victory Hand', cp: 'U+270C' },
    { emoji: '🤞', name: 'Crossed Fingers', cp: 'U+1F91E' },
    { emoji: '🤟', name: 'Love-You Gesture', cp: 'U+1F91F' },
    { emoji: '🤘', name: 'Sign of the Horns', cp: 'U+1F918' },
    { emoji: '👍', name: 'Thumbs Up', cp: 'U+1F44D' },
    { emoji: '👎', name: 'Thumbs Down', cp: 'U+1F44E' },
    { emoji: '👏', name: 'Clapping Hands', cp: 'U+1F44F' },
    { emoji: '🙌', name: 'Raising Hands', cp: 'U+1F64C' },
    { emoji: '🤲', name: 'Palms Up Together', cp: 'U+1F932' },
    { emoji: '🤝', name: 'Handshake', cp: 'U+1F91D' },
    { emoji: '🙏', name: 'Folded Hands', cp: 'U+1F64F' },
    { emoji: '💪', name: 'Flexed Biceps', cp: 'U+1F4AA' },
    { emoji: '🦾', name: 'Mechanical Arm', cp: 'U+1F9BE' },
    { emoji: '👶', name: 'Baby', cp: 'U+1F476' },
    { emoji: '🧒', name: 'Child', cp: 'U+1F9D2' },
    { emoji: '👦', name: 'Boy', cp: 'U+1F466' },
    { emoji: '👧', name: 'Girl', cp: 'U+1F467' },
  ],
  Animals: [
    { emoji: '🐶', name: 'Dog Face', cp: 'U+1F436' },
    { emoji: '🐱', name: 'Cat Face', cp: 'U+1F431' },
    { emoji: '🐭', name: 'Mouse Face', cp: 'U+1F42D' },
    { emoji: '🐹', name: 'Hamster', cp: 'U+1F439' },
    { emoji: '🐰', name: 'Rabbit Face', cp: 'U+1F430' },
    { emoji: '🦊', name: 'Fox', cp: 'U+1F98A' },
    { emoji: '🐻', name: 'Bear', cp: 'U+1F43B' },
    { emoji: '🐼', name: 'Panda', cp: 'U+1F43C' },
    { emoji: '🐨', name: 'Koala', cp: 'U+1F428' },
    { emoji: '🐯', name: 'Tiger Face', cp: 'U+1F42F' },
    { emoji: '🦁', name: 'Lion', cp: 'U+1F981' },
    { emoji: '🐮', name: 'Cow Face', cp: 'U+1F42E' },
    { emoji: '🐷', name: 'Pig Face', cp: 'U+1F437' },
    { emoji: '🐸', name: 'Frog', cp: 'U+1F438' },
    { emoji: '🐵', name: 'Monkey Face', cp: 'U+1F435' },
    { emoji: '🙈', name: 'See-No-Evil Monkey', cp: 'U+1F648' },
    { emoji: '🐔', name: 'Chicken', cp: 'U+1F414' },
    { emoji: '🐧', name: 'Penguin', cp: 'U+1F427' },
    { emoji: '🐦', name: 'Bird', cp: 'U+1F426' },
    { emoji: '🦆', name: 'Duck', cp: 'U+1F986' },
    { emoji: '🦅', name: 'Eagle', cp: 'U+1F985' },
    { emoji: '🦉', name: 'Owl', cp: 'U+1F989' },
    { emoji: '🐺', name: 'Wolf', cp: 'U+1F43A' },
    { emoji: '🦄', name: 'Unicorn', cp: 'U+1F984' },
  ],
  Food: [
    { emoji: '🍏', name: 'Green Apple', cp: 'U+1F34F' },
    { emoji: '🍎', name: 'Red Apple', cp: 'U+1F34E' },
    { emoji: '🍊', name: 'Tangerine', cp: 'U+1F34A' },
    { emoji: '🍋', name: 'Lemon', cp: 'U+1F34B' },
    { emoji: '🍌', name: 'Banana', cp: 'U+1F34C' },
    { emoji: '🍉', name: 'Watermelon', cp: 'U+1F349' },
    { emoji: '🍇', name: 'Grapes', cp: 'U+1F347' },
    { emoji: '🍓', name: 'Strawberry', cp: 'U+1F353' },
    { emoji: '🫐', name: 'Blueberries', cp: 'U+1FAD0' },
    { emoji: '🍒', name: 'Cherries', cp: 'U+1F352' },
    { emoji: '🍑', name: 'Peach', cp: 'U+1F351' },
    { emoji: '🍕', name: 'Pizza', cp: 'U+1F355' },
    { emoji: '🍔', name: 'Hamburger', cp: 'U+1F354' },
    { emoji: '🍟', name: 'French Fries', cp: 'U+1F35F' },
    { emoji: '🌭', name: 'Hot Dog', cp: 'U+1F32D' },
    { emoji: '🍿', name: 'Popcorn', cp: 'U+1F37F' },
    { emoji: '🧁', name: 'Cupcake', cp: 'U+1F9C1' },
    { emoji: '🎂', name: 'Birthday Cake', cp: 'U+1F382' },
    { emoji: '🍰', name: 'Shortcake', cp: 'U+1F370' },
    { emoji: '🍩', name: 'Doughnut', cp: 'U+1F369' },
    { emoji: '🍪', name: 'Cookie', cp: 'U+1F36A' },
    { emoji: '☕', name: 'Hot Beverage', cp: 'U+2615' },
    { emoji: '🍵', name: 'Teacup Without Handle', cp: 'U+1F375' },
    { emoji: '🧋', name: 'Bubble Tea', cp: 'U+1F9CB' },
  ],
  Travel: [
    { emoji: '🚗', name: 'Automobile', cp: 'U+1F697' },
    { emoji: '🚕', name: 'Taxi', cp: 'U+1F695' },
    { emoji: '🚙', name: 'Sport Utility Vehicle', cp: 'U+1F699' },
    { emoji: '🚌', name: 'Bus', cp: 'U+1F68C' },
    { emoji: '🚎', name: 'Trolleybus', cp: 'U+1F68E' },
    { emoji: '🏎', name: 'Racing Car', cp: 'U+1F3CE' },
    { emoji: '🚓', name: 'Police Car', cp: 'U+1F693' },
    { emoji: '🚑', name: 'Ambulance', cp: 'U+1F691' },
    { emoji: '🚒', name: 'Fire Engine', cp: 'U+1F692' },
    { emoji: '✈️', name: 'Airplane', cp: 'U+2708' },
    { emoji: '🚀', name: 'Rocket', cp: 'U+1F680' },
    { emoji: '🛸', name: 'Flying Saucer', cp: 'U+1F6F8' },
    { emoji: '🚂', name: 'Locomotive', cp: 'U+1F682' },
    { emoji: '🚢', name: 'Ship', cp: 'U+1F6A2' },
    { emoji: '⛵', name: 'Sailboat', cp: 'U+26F5' },
    { emoji: '🏖️', name: 'Beach with Umbrella', cp: 'U+1F3D6' },
    { emoji: '🏔️', name: 'Snow-Capped Mountain', cp: 'U+1F3D4' },
    { emoji: '🗼', name: 'Tokyo Tower', cp: 'U+1F5FC' },
    { emoji: '🗽', name: 'Statue of Liberty', cp: 'U+1F5FD' },
    { emoji: '🏰', name: 'European Castle', cp: 'U+1F3F0' },
    { emoji: '🌍', name: 'Globe Showing Europe-Africa', cp: 'U+1F30D' },
    { emoji: '🌏', name: 'Globe Showing Asia-Australia', cp: 'U+1F30F' },
    { emoji: '🌐', name: 'Globe with Meridians', cp: 'U+1F310' },
    { emoji: '🗺️', name: 'World Map', cp: 'U+1F5FA' },
  ],
  Activities: [
    { emoji: '⚽', name: 'Soccer Ball', cp: 'U+26BD' },
    { emoji: '🏀', name: 'Basketball', cp: 'U+1F3C0' },
    { emoji: '🏈', name: 'American Football', cp: 'U+1F3C8' },
    { emoji: '⚾', name: 'Baseball', cp: 'U+26BE' },
    { emoji: '🥎', name: 'Softball', cp: 'U+1F94E' },
    { emoji: '🎾', name: 'Tennis', cp: 'U+1F3BE' },
    { emoji: '🏐', name: 'Volleyball', cp: 'U+1F3D0' },
    { emoji: '🏉', name: 'Rugby Football', cp: 'U+1F3C9' },
    { emoji: '🎱', name: 'Pool 8 Ball', cp: 'U+1F3B1' },
    { emoji: '🏓', name: 'Ping Pong', cp: 'U+1F3D3' },
    { emoji: '🏸', name: 'Badminton', cp: 'U+1F3F8' },
    { emoji: '🥊', name: 'Boxing Glove', cp: 'U+1F94A' },
    { emoji: '⛷️', name: 'Skier', cp: 'U+26F7' },
    { emoji: '🏄', name: 'Person Surfing', cp: 'U+1F3C4' },
    { emoji: '🏊', name: 'Person Swimming', cp: 'U+1F3CA' },
    { emoji: '🚴', name: 'Person Biking', cp: 'U+1F6B4' },
    { emoji: '🏋️', name: 'Person Lifting Weights', cp: 'U+1F3CB' },
    { emoji: '🎮', name: 'Video Game', cp: 'U+1F3AE' },
    { emoji: '🎯', name: 'Direct Hit', cp: 'U+1F3AF' },
    { emoji: '🎲', name: 'Game Die', cp: 'U+1F3B2' },
    { emoji: '🎸', name: 'Guitar', cp: 'U+1F3B8' },
    { emoji: '🎹', name: 'Musical Keyboard', cp: 'U+1F3B9' },
    { emoji: '🎭', name: 'Performing Arts', cp: 'U+1F3AD' },
    { emoji: '🎨', name: 'Artist Palette', cp: 'U+1F3A8' },
  ],
  Objects: [
    { emoji: '💡', name: 'Light Bulb', cp: 'U+1F4A1' },
    { emoji: '🔦', name: 'Flashlight', cp: 'U+1F526' },
    { emoji: '📱', name: 'Mobile Phone', cp: 'U+1F4F1' },
    { emoji: '💻', name: 'Laptop', cp: 'U+1F4BB' },
    { emoji: '⌨️', name: 'Keyboard', cp: 'U+2328' },
    { emoji: '🖥️', name: 'Desktop Computer', cp: 'U+1F5A5' },
    { emoji: '🖨️', name: 'Printer', cp: 'U+1F5A8' },
    { emoji: '📷', name: 'Camera', cp: 'U+1F4F7' },
    { emoji: '📺', name: 'Television', cp: 'U+1F4FA' },
    { emoji: '📻', name: 'Radio', cp: 'U+1F4FB' },
    { emoji: '🔋', name: 'Battery', cp: 'U+1F50B' },
    { emoji: '💾', name: 'Floppy Disk', cp: 'U+1F4BE' },
    { emoji: '💿', name: 'Optical Disk', cp: 'U+1F4BF' },
    { emoji: '📀', name: 'DVD', cp: 'U+1F4C0' },
    { emoji: '🔑', name: 'Key', cp: 'U+1F511' },
    { emoji: '🔒', name: 'Locked', cp: 'U+1F512' },
    { emoji: '🔓', name: 'Unlocked', cp: 'U+1F513' },
    { emoji: '🔧', name: 'Wrench', cp: 'U+1F527' },
    { emoji: '🔨', name: 'Hammer', cp: 'U+1F528' },
    { emoji: '⚙️', name: 'Gear', cp: 'U+2699' },
    { emoji: '🧲', name: 'Magnet', cp: 'U+1F9F2' },
    { emoji: '💊', name: 'Pill', cp: 'U+1F48A' },
    { emoji: '📚', name: 'Books', cp: 'U+1F4DA' },
    { emoji: '✏️', name: 'Pencil', cp: 'U+270F' },
  ],
  Symbols: [
    { emoji: '❤️', name: 'Red Heart', cp: 'U+2764' },
    { emoji: '🧡', name: 'Orange Heart', cp: 'U+1F9E1' },
    { emoji: '💛', name: 'Yellow Heart', cp: 'U+1F49B' },
    { emoji: '💚', name: 'Green Heart', cp: 'U+1F49A' },
    { emoji: '💙', name: 'Blue Heart', cp: 'U+1F499' },
    { emoji: '💜', name: 'Purple Heart', cp: 'U+1F49C' },
    { emoji: '🖤', name: 'Black Heart', cp: 'U+1F5A4' },
    { emoji: '🤍', name: 'White Heart', cp: 'U+1F90D' },
    { emoji: '💔', name: 'Broken Heart', cp: 'U+1F494' },
    { emoji: '✨', name: 'Sparkles', cp: 'U+2728' },
    { emoji: '⭐', name: 'Star', cp: 'U+2B50' },
    { emoji: '🌟', name: 'Glowing Star', cp: 'U+1F31F' },
    { emoji: '💫', name: 'Dizzy', cp: 'U+1F4AB' },
    { emoji: '⚡', name: 'High Voltage', cp: 'U+26A1' },
    { emoji: '🔥', name: 'Fire', cp: 'U+1F525' },
    { emoji: '💥', name: 'Collision', cp: 'U+1F4A5' },
    { emoji: '🌈', name: 'Rainbow', cp: 'U+1F308' },
    { emoji: '☀️', name: 'Sun', cp: 'U+2600' },
    { emoji: '🌙', name: 'Crescent Moon', cp: 'U+1F319' },
    { emoji: '❄️', name: 'Snowflake', cp: 'U+2744' },
    { emoji: '✅', name: 'Check Mark Button', cp: 'U+2705' },
    { emoji: '❌', name: 'Cross Mark', cp: 'U+274C' },
    { emoji: '⚠️', name: 'Warning', cp: 'U+26A0' },
    { emoji: '💯', name: 'Hundred Points', cp: 'U+1F4AF' },
  ],
  Flags: [
    { emoji: '🏳️', name: 'White Flag', cp: 'U+1F3F3' },
    { emoji: '🏴', name: 'Black Flag', cp: 'U+1F3F4' },
    { emoji: '🚩', name: 'Triangular Flag', cp: 'U+1F6A9' },
    { emoji: '🏁', name: 'Chequered Flag', cp: 'U+1F3C1' },
    { emoji: '🎌', name: 'Crossed Flags', cp: 'U+1F38C' },
    { emoji: '🏳️‍🌈', name: 'Rainbow Flag', cp: 'U+1F3F3 U+200D U+1F308' },
    { emoji: '🏳️‍⚧️', name: 'Transgender Flag', cp: 'U+1F3F3 U+200D U+26A7' },
    { emoji: '🇺🇸', name: 'Flag: United States', cp: 'U+1F1FA U+1F1F8' },
    { emoji: '🇬🇧', name: 'Flag: United Kingdom', cp: 'U+1F1EC U+1F1E7' },
    { emoji: '🇨🇳', name: 'Flag: China', cp: 'U+1F1E8 U+1F1F3' },
    { emoji: '🇯🇵', name: 'Flag: Japan', cp: 'U+1F1EF U+1F1F5' },
    { emoji: '🇩🇪', name: 'Flag: Germany', cp: 'U+1F1E9 U+1F1EA' },
    { emoji: '🇫🇷', name: 'Flag: France', cp: 'U+1F1EB U+1F1F7' },
    { emoji: '🇧🇷', name: 'Flag: Brazil', cp: 'U+1F1E7 U+1F1F7' },
    { emoji: '🇮🇳', name: 'Flag: India', cp: 'U+1F1EE U+1F1F3' },
    { emoji: '🇰🇷', name: 'Flag: South Korea', cp: 'U+1F1F0 U+1F1F7' },
    { emoji: '🇷🇺', name: 'Flag: Russia', cp: 'U+1F1F7 U+1F1FA' },
    { emoji: '🇨🇦', name: 'Flag: Canada', cp: 'U+1F1E8 U+1F1E6' },
    { emoji: '🇦🇺', name: 'Flag: Australia', cp: 'U+1F1E6 U+1F1FA' },
    { emoji: '🇮🇹', name: 'Flag: Italy', cp: 'U+1F1EE U+1F1F9' },
    { emoji: '🇪🇸', name: 'Flag: Spain', cp: 'U+1F1EA U+1F1F8' },
    { emoji: '🇲🇽', name: 'Flag: Mexico', cp: 'U+1F1F2 U+1F1FD' },
    { emoji: '🇸🇬', name: 'Flag: Singapore', cp: 'U+1F1F8 U+1F1EC' },
    { emoji: '🇿🇦', name: 'Flag: South Africa', cp: 'U+1F1FF U+1F1E6' },
  ],
};

const CATEGORIES = Object.keys(EMOJI_DATA);

const EmojiPicker = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(String(text))
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  }, [t]);

  const filteredEmojis = useMemo(() => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const all = Object.values(EMOJI_DATA).flat();
      return all.filter(e => e.name.toLowerCase().includes(q) || e.emoji.includes(q) || e.cp.toLowerCase().includes(q));
    }
    return EMOJI_DATA[category] || [];
  }, [search, category]);

  const handleEmojiClick = (e) => {
    setSelected(e);
    handleCopy(e.emoji);
  };

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('emojiPicker.title')}
      </Typography>

      <Paper elevation={2} sx={{ p: isMobile ? 2 : 3, mb: 2 }}>
        <TextField
          fullWidth
          placeholder={t('emojiPicker.searchPlaceholder')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
          }}
          size="small"
          sx={{ mb: 2 }}
        />

        {!search && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            {CATEGORIES.map(cat => (
              <Chip
                key={cat}
                label={cat}
                clickable
                color={category === cat ? 'primary' : 'default'}
                onClick={() => setCategory(cat)}
                size="small"
              />
            ))}
          </Box>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? 44 : 52}px, 1fr))`,
            gap: 0.5,
            maxHeight: 360,
            overflowY: 'auto',
          }}
        >
          {filteredEmojis.map((e, idx) => (
            <Tooltip key={idx} title={`${e.name} · ${e.cp}`} placement="top">
              <Box
                onClick={() => handleEmojiClick(e)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isMobile ? 22 : 26,
                  width: isMobile ? 44 : 52,
                  height: isMobile ? 44 : 52,
                  cursor: 'pointer',
                  borderRadius: 1,
                  border: selected?.emoji === e.emoji ? `2px solid ${theme.palette.primary.main}` : '2px solid transparent',
                  '&:hover': { bgcolor: 'action.hover' },
                  userSelect: 'none',
                }}
              >
                {e.emoji}
              </Box>
            </Tooltip>
          ))}
          {filteredEmojis.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ gridColumn: '1/-1', py: 4, textAlign: 'center' }}>
              {t('emojiPicker.noResults')}
            </Typography>
          )}
        </Box>
      </Paper>

      {selected && (
        <Paper elevation={2} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography sx={{ fontSize: 48 }}>{selected.emoji}</Typography>
          <Box sx={{ flex: 1 }}>
            <Typography fontWeight={600}>{selected.name}</Typography>
            <Typography variant="body2" color="text.secondary">{selected.cp}</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" size="small" onClick={() => handleCopy(selected.emoji)}>
              Copy Emoji
            </Button>
            <Button variant="outlined" size="small" onClick={() => handleCopy(selected.cp)}>
              Copy Code
            </Button>
          </Stack>
        </Paper>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Container>
  );
};

export default EmojiPicker;
