import React, { useState, useRef, useEffect } from 'react';
import {
  Container,
  TextField,
  Button,
  Box,
  Typography,
  Paper,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventIcon from '@mui/icons-material/Event';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';
import { setCookie, getCookie } from '../utils/cookie';

// Common timezone list
const TIMEZONES = [
  { value: 'Asia/Shanghai', label: 'Asia/Shanghai (UTC+8)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (UTC+9)' },
  { value: 'Asia/Seoul', label: 'Asia/Seoul (UTC+9)' },
  { value: 'Asia/Hong_Kong', label: 'Asia/Hong_Kong (UTC+8)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (UTC+8)' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok (UTC+7)' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai (UTC+4)' },
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (UTC+5:30)' },
  { value: 'Europe/London', label: 'Europe/London (UTC+0/+1)' },
  { value: 'Europe/Paris', label: 'Europe/Paris (UTC+1/+2)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (UTC+1/+2)' },
  { value: 'Europe/Rome', label: 'Europe/Rome (UTC+1/+2)' },
  { value: 'Europe/Moscow', label: 'Europe/Moscow (UTC+3)' },
  { value: 'America/New_York', label: 'America/New_York (UTC-5/-4)' },
  { value: 'America/Chicago', label: 'America/Chicago (UTC-6/-5)' },
  { value: 'America/Denver', label: 'America/Denver (UTC-7/-6)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (UTC-8/-7)' },
  { value: 'America/Toronto', label: 'America/Toronto (UTC-5/-4)' },
  { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo (UTC-3/-2)' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney (UTC+10/+11)' },
  { value: 'Australia/Melbourne', label: 'Australia/Melbourne (UTC+10/+11)' },
  { value: 'Pacific/Auckland', label: 'Pacific/Auckland (UTC+12/+13)' },
  { value: 'UTC', label: 'UTC (UTC+0)' }
];

const TimestampConverter = () => {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // Current timestamp display state
  const [currentTimestamp, setCurrentTimestamp] = useState('');
  const [isRunning, setIsRunning] = useState(true);
  const [currentTimestampUnit, setCurrentTimestampUnit] = useState('seconds'); // Unit for current timestamp display
  const intervalRef = useRef(null);
  
  // Timestamp to datetime state
  const [timestampInput, setTimestampInput] = useState(Math.floor(Date.now() / 1000).toString());
  const [timestampUnit, setTimestampUnit] = useState('seconds');
  const [timestampResult, setTimestampResult] = useState('');
  const [timestampTimezone, setTimestampTimezone] = useState(() => {
    // 1. Prefer cookie (Timestamp to Date)
    const cookieTzToDate = getCookie('timestamp_timezone_to_date');
    if (cookieTzToDate && TIMEZONES.some(tz => tz.value === cookieTzToDate)) {
      return cookieTzToDate;
    }
    // 2. If no cookie, try local timezone
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (localTz && TIMEZONES.some(tz => tz.value === localTz)) {
      return localTz;
    }
    // 3. Fallback to default
    return 'Asia/Shanghai';
  });
  
  // Datetime to timestamp state
  const [datetimeInput, setDatetimeInput] = useState('');
  const [datetimeTimezone, setDatetimeTimezone] = useState(() => {
    // 1. Prefer cookie (Date to Timestamp)
    const cookieTzToTimestamp = getCookie('timestamp_timezone_to_timestamp');
    if (cookieTzToTimestamp && TIMEZONES.some(tz => tz.value === cookieTzToTimestamp)) {
      return cookieTzToTimestamp;
    }
    // 2. If no cookie, try local timezone
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (localTz && TIMEZONES.some(tz => tz.value === localTz)) {
      return localTz;
    }
    // 3. Fallback to default
    return 'Asia/Shanghai';
  });
  const [datetimeResult, setDatetimeResult] = useState('');
  const [datetimeUnit, setDatetimeUnit] = useState('seconds');
  
  // Manual time picker state
  const [showManualSelector, setShowManualSelector] = useState(false);
  const [manualTime, setManualTime] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    day: new Date().getDate(),
    hour: new Date().getHours(),
    minute: new Date().getMinutes(),
    second: new Date().getSeconds()
  });
  
  // Error message state
  const [errorMessage, setErrorMessage] = useState('');
  const [showError, setShowError] = useState(false);
  
  // Copy status
  const [copyStatus, setCopyStatus] = useState('');

  // Update current timestamp
  const updateCurrentTimestamp = () => {
    const now = Date.now();
    if (currentTimestampUnit === 'seconds') {
      setCurrentTimestamp(Math.floor(now / 1000).toString());
    } else {
      setCurrentTimestamp(now.toString());
    }
  };

  // Start/stop timestamp updates
  useEffect(() => {
    if (isRunning) {
      updateCurrentTimestamp();
      intervalRef.current = setInterval(updateCurrentTimestamp, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, currentTimestampUnit]);

  const handleStart = () => {
    setIsRunning(true);
  };

  const handleStop = () => {
    setIsRunning(false);
  };

  const handleRefresh = () => {
    updateCurrentTimestamp();
  };

  // Toggle current timestamp unit
  const toggleCurrentTimestampUnit = () => {
    setCurrentTimestampUnit(prev => prev === 'seconds' ? 'milliseconds' : 'seconds');
  };

  // Format date with timezone
  const formatDateWithTimezone = (date, timezone) => {
    try {
      return new Intl.DateTimeFormat('zh-CN', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(date).replace(/\//g, '-');
    } catch (error) {
      // Fallback to local time if timezone is unsupported
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }
  };

  // Show error message
  const showErrorMessage = (message) => {
    setErrorMessage(message);
    setShowError(true);
  };

  // Copy timestamp
  const handleCopyTimestamp = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(currentTimestamp)
        .then(() => {
          setCopyStatus('success');
          setTimeout(() => setCopyStatus(''), 2000);
        })
        .catch(() => {
          fallbackCopy(currentTimestamp);
        });
    } else {
      fallbackCopy(currentTimestamp);
    }
  };

  const fallbackCopy = (text) => {
    try {
      const textField = document.createElement('textarea');
      textField.value = text;
      document.body.appendChild(textField);
      textField.select();
      textField.focus();
      if (textField && textField.style) {
        textField.style.position = 'fixed';
        textField.style.top = '-1000px';
        textField.style.left = '-1000px';
      }
      document.execCommand('copy');
      document.body.removeChild(textField);
      setCopyStatus('success');
      setTimeout(() => setCopyStatus(''), 2000);
    } catch (e) {
      setCopyStatus('fail');
      setTimeout(() => setCopyStatus(''), 2000);
    }
  };

  // Convert timestamp to datetime
  const handleTimestampConvert = () => {
    try {
      const inputValue = timestampInput.trim();
      
      if (!inputValue) {
        setTimestampResult('');
        return;
      }

      const timestamp = parseInt(inputValue);
      if (isNaN(timestamp)) {
        showErrorMessage(t('timestamp.invalidTimestamp'));
        setTimestampResult('');
        return;
      }

      // Validate timestamp range (negative values only)
      if (timestamp < 0) {
        showErrorMessage(t('timestamp.timestampOutOfRange'));
        setTimestampResult('');
        return;
      }

      let date;
      if (timestampUnit === 'seconds') {
        date = new Date(timestamp * 1000);
      } else {
        date = new Date(timestamp);
      }

      if (isNaN(date.getTime())) {
        showErrorMessage(t('timestamp.invalidTimestamp'));
        setTimestampResult('');
        return;
      }

      const formattedDate = formatDateWithTimezone(date, timestampTimezone);
      setTimestampResult(formattedDate);
    } catch (error) {
      showErrorMessage(t('timestamp.convertError'));
      setTimestampResult('');
    }
  };

  // Convert datetime to timestamp
  const handleDatetimeConvert = () => {
    try {
      if (!datetimeInput || !datetimeInput.trim()) {
        setDatetimeResult('');
        return;
      }

      // Parse datetime string; supports multiple formats
      let timestamp;
      const cleanInput = datetimeInput.trim();
      
      // Try different date formats
      const dateFormats = [
        // Standard: 2025-06-04 15:57:46 (variable-length year)
        /^(\d+)-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2}):(\d{1,2})$/,
        // Alternate: 2025/06/04 15:57:46 (variable-length year)
        /^(\d+)\/(\d{1,2})\/(\d{1,2})\s+(\d{1,2}):(\d{1,2}):(\d{1,2})$/,
        // Short: 2025-6-4 15:57:46 (variable-length year)
        /^(\d+)-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2}):(\d{1,2})$/
      ];

      // Date-only formats (no time component)
      const dateOnlyFormats = [
        // Standard date: 2025-06-04 (variable-length year)
        /^(\d+)-(\d{1,2})-(\d{1,2})$/,
        // Alternate date: 2025/06/04 (variable-length year)
        /^(\d+)\/(\d{1,2})\/(\d{1,2})$/
      ];

      let match = null;
      let isDateOnly = false;
      
      // Try full datetime formats first
      for (const format of dateFormats) {
        match = cleanInput.match(format);
        if (match) break;
      }
      
      // If no full match, try date-only formats
      if (!match) {
        for (const format of dateOnlyFormats) {
          match = cleanInput.match(format);
          if (match) {
            isDateOnly = true;
            break;
          }
        }
      }

      if (match) {
        const [, year, month, day, hour, minute, second] = match;
        
        // Build base datetime values
        const y = parseInt(year);
        const m = parseInt(month);
        const d = parseInt(day);
        const h = isDateOnly ? 0 : parseInt(hour); // Default to midnight for date-only input
        const min = isDateOnly ? 0 : parseInt(minute);
        const s = isDateOnly ? 0 : parseInt(second);
        
        // Validate datetime components
        if (m < 1 || m > 12) {
          showErrorMessage(t('timestamp.invalidMonth'));
          setDatetimeResult('');
          return;
        }
        if (d < 1 || d > 31) {
          showErrorMessage(t('timestamp.invalidDay'));
          setDatetimeResult('');
          return;
        }
        if (!isDateOnly && (h < 0 || h > 23)) {
          showErrorMessage(t('timestamp.invalidHour'));
          setDatetimeResult('');
          return;
        }
        if (!isDateOnly && (min < 0 || min > 59)) {
          showErrorMessage(t('timestamp.invalidMinute'));
          setDatetimeResult('');
          return;
        }
        if (!isDateOnly && (s < 0 || s > 59)) {
          showErrorMessage(t('timestamp.invalidSecond'));
          setDatetimeResult('');
          return;
        }
        
        // Create timestamp in the selected timezone
        timestamp = createTimestampInTimezone(y, m, d, h, min, s, datetimeTimezone);
        
        if (isNaN(timestamp) || !isFinite(timestamp)) {
          showErrorMessage(t('timestamp.invalidDateTime'));
          setDatetimeResult('');
          return;
        }
      } else {
        // No format matched; show format error
        showErrorMessage(t('timestamp.invalidDateFormat'));
        setDatetimeResult('');
        return;
      }

      if (datetimeUnit === 'seconds') {
        setDatetimeResult(Math.floor(timestamp / 1000).toString());
      } else {
        setDatetimeResult(timestamp.toString());
      }
    } catch (error) {
      showErrorMessage(t('timestamp.convertError'));
      setDatetimeResult('');
    }
  };
  
  // Create a timestamp in the given timezone
  const createTimestampInTimezone = (year, month, day, hour, minute, second, timezone) => {
    try {
      // Very large years exceed JavaScript Date limits; compute manually
      // First check whether the year is within the safe Date range
      const MAX_SAFE_YEAR = 9999; // Conservative upper bound for Date
      const MIN_SAFE_YEAR = 1; // Conservative lower bound for Date
      
      if (year >= MIN_SAFE_YEAR && year <= MAX_SAFE_YEAR) {
        // Within safe range: use standard Date logic
        const isoString = `${year.toString()}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}T${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
        
        if (timezone === 'UTC') {
          return new Date(isoString + 'Z').getTime();
        } else {
          const assumedLocal = new Date(isoString);
          const inTargetZone = new Date(assumedLocal.toLocaleString('en-US', { timeZone: timezone }));
          const offset = assumedLocal.getTime() - inTargetZone.getTime();
          return assumedLocal.getTime() + offset;
        }
      } else {
        // Outside safe range: compute timestamp manually
        
        // Days from year 1 Jan 1 to the target date (simplified)
        const daysFromYear1 = calculateDaysFromYear1(year, month, day);
        
        // Convert to milliseconds and add time-of-day
        const dayInMs = 24 * 60 * 60 * 1000;
        const timeInMs = hour * 60 * 60 * 1000 + minute * 60 * 1000 + second * 1000;
        
        // JavaScript timestamps are relative to 1970-01-01
        // Days from year 1 to 1970: 719163 (leap years included)
        const daysFrom1To1970 = 719163;
        let timestamp = (daysFromYear1 - daysFrom1To1970) * dayInMs + timeInMs;
        
                 // Apply timezone offset
         if (timezone !== 'UTC') {
           // Offset of the timezone from UTC (milliseconds)
           let timezoneOffset = 0;
           
           // Simplified timezone offset handling
           try {
             // Compare UTC time with the same instant in the target timezone
             const testDate = new Date('2020-06-01T12:00:00Z'); // UTC reference
             const utcHours = testDate.getUTCHours(); // 12
             
             // Format UTC instant in the target timezone
             const localTimeString = testDate.toLocaleString('en-US', { 
               timeZone: timezone, 
               hour12: false,
               hour: '2-digit',
               minute: '2-digit'
             });
             const localHours = parseInt(localTimeString.split(':')[0]);
             
             // Offset hours: local time minus UTC time
             let offsetHours = localHours - utcHours;
             if (offsetHours > 12) offsetHours -= 24; // Wrap across midnight
             if (offsetHours < -12) offsetHours += 24;
             
             timezoneOffset = offsetHours * 60 * 60 * 1000; // Convert to milliseconds
           } catch (error) {
             timezoneOffset = 0;
           }
           
           // Apply offset: input is local time; convert to UTC
           // e.g. Asia/Shanghai (UTC+8): local is 8h ahead of UTC
           // UTC timestamp = local timestamp minus the offset
           timestamp -= timezoneOffset;
         }
        

        
        return timestamp;
      }
    } catch (error) {
      // Fallback: simple day-count based timestamp
      const daysFromYear1 = calculateDaysFromYear1(year, month, day);
      const dayInMs = 24 * 60 * 60 * 1000;
      const timeInMs = hour * 60 * 60 * 1000 + minute * 60 * 1000 + second * 1000;
      const daysFrom1To1970 = 719163;
      return (daysFromYear1 - daysFrom1To1970) * dayInMs + timeInMs;
    }
  };
  
  // Days from year 1 Jan 1 to the given date
  const calculateDaysFromYear1 = (year, month, day) => {
    try {
      // Formula-based calculation for performance on large years
      const y = year - 1; // Full years before the target year
      
      // Day count for complete years (formula)
      // Regular years = y - leap years
      // Leap years = floor(y/4) - floor(y/100) + floor(y/400)
      const leapYears = Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400);
      const regularYears = y - leapYears;
      
      // Guard against non-finite values
      if (!isFinite(leapYears) || !isFinite(regularYears)) {
        return NaN;
      }
      
      let totalDays = regularYears * 365 + leapYears * 366;
      
      // Guard against overflow
      if (!isFinite(totalDays)) {
        return NaN;
      }
      
      // Days from Jan 1 to the target month
      const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      for (let m = 1; m < month; m++) {
        if (m === 2 && isLeapYear(year)) {
          totalDays += 29;
        } else {
          totalDays += daysInMonth[m - 1];
        }
      }
      
      // Add days within the target month
      totalDays += day;
      
      return totalDays;
    } catch (error) {
      return NaN;
    }
  };
  
  // Whether the year is a leap year
  const isLeapYear = (year) => {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  };

  // Manual time picker handlers
  const handleManualTimeChange = (field, value) => {
    const numValue = parseInt(value) || 0;
    
    // Clamp input to valid ranges
    let validValue = numValue;
    switch (field) {
      case 'year':
        validValue = Math.max(1, numValue);
        break;
      case 'month':
        validValue = Math.max(1, Math.min(12, numValue));
        break;
      case 'day':
        const maxDay = field === 'day' ? getMaxDayInMonth(manualTime.year, manualTime.month) : 31;
        validValue = Math.max(1, Math.min(maxDay, numValue));
        break;
      case 'hour':
        validValue = Math.max(0, Math.min(23, numValue));
        break;
      case 'minute':
      case 'second':
        validValue = Math.max(0, Math.min(59, numValue));
        break;
    }
    
    setManualTime(prev => ({
      ...prev,
      [field]: validValue
    }));
  };

  // Max days in the given month/year
  const getMaxDayInMonth = (year, month) => {
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (month === 2 && isLeapYear(year)) {
      return 29;
    }
    return daysInMonth[month - 1] || 31;
  };

  // Apply manually selected time
  const handleManualTimeConfirm = () => {
    const { year, month, day, hour, minute, second } = manualTime;
    
    // Validate the date
    const maxDay = getMaxDayInMonth(year, month);
    if (day > maxDay) {
      // Clamp day to last day of month if out of range
      setManualTime(prev => ({ ...prev, day: maxDay }));
      return;
    }
    
    // Format as standard datetime string
    const formattedDateTime = 
      `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')} ` +
      `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
    
    setDatetimeInput(formattedDateTime);
    setShowManualSelector(false);
    
    // Trigger conversion automatically
    setTimeout(() => {
      handleDatetimeConvert();
    }, 100);
  };

  // Open manual time picker
  const handleOpenManualSelector = () => {
    // Pre-fill from current input when parseable
    if (datetimeInput) {
      const match = datetimeInput.match(/^(\d+)-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2}):(\d{1,2})$/);
      if (match) {
        const [, year, month, day, hour, minute, second] = match;
        setManualTime({
          year: parseInt(year),
          month: parseInt(month),
          day: parseInt(day),
          hour: parseInt(hour),
          minute: parseInt(minute),
          second: parseInt(second)
        });
      }
    }
    setShowManualSelector(true);
  };

  // Initialize defaults and run first conversion
  useEffect(() => {
    const now = new Date();
    const formattedNow = formatDateWithTimezone(now, datetimeTimezone);
    setDatetimeInput(formattedNow);
    
    // Run initial conversion
    const timer = setTimeout(() => {
      // Convert timestamp to datetime
      try {
        const timestamp = parseInt(timestampInput.trim());
        if (!isNaN(timestamp)) {
          let date;
          if (timestampUnit === 'seconds') {
            date = new Date(timestamp * 1000);
          } else {
            date = new Date(timestamp);
          }
          if (!isNaN(date.getTime())) {
            const formattedDate = formatDateWithTimezone(date, timestampTimezone);
            setTimestampResult(formattedDate);
          }
        }
      } catch (error) {
        // Ignore errors
      }
      
      // Convert datetime to timestamp
      const timestamp = now.getTime();
      if (datetimeUnit === 'seconds') {
        setDatetimeResult(Math.floor(timestamp / 1000).toString());
      } else {
        setDatetimeResult(timestamp.toString());
      }
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  // Re-convert when timezone changes
  useEffect(() => {
    if (timestampInput) {
      handleTimestampConvert();
    }
  }, [timestampTimezone]);

  useEffect(() => {
    if (datetimeInput) {
      setTimeout(() => {
        handleDatetimeConvert();
      }, 100);
    }
  }, [datetimeTimezone, datetimeUnit]);

  // Refresh display when current timestamp unit changes
  useEffect(() => {
    updateCurrentTimestamp();
  }, [currentTimestampUnit]);

  // Persist each timezone selection to its own cookie
  useEffect(() => {
    if (timestampTimezone) {
      setCookie('timestamp_timezone_to_date', timestampTimezone);
    }
  }, [timestampTimezone]);

  useEffect(() => {
    if (datetimeTimezone) {
      setCookie('timestamp_timezone_to_timestamp', datetimeTimezone);
    }
  }, [datetimeTimezone]);

  // Manual time picker dialog — shared by mobile and desktop
  const manualSelectorDialog = (
    <Dialog 
      open={showManualSelector} 
      onClose={() => setShowManualSelector(false)}
      maxWidth="sm"
      fullWidth
      sx={{ zIndex: 9999 }}
    >
      <DialogTitle>
        {t('timestamp.selectDateTime')}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 6, sm: 4 }}>
            <TextField
              label={t('timestamp.year')}
              type="number"
              fullWidth
              value={manualTime.year}
              onChange={(e) => handleManualTimeChange('year', e.target.value)}
              slotProps={{ htmlInput: { min: 1 } }}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <TextField
              label={t('timestamp.month')}
              type="number"
              fullWidth
              value={manualTime.month}
              onChange={(e) => handleManualTimeChange('month', e.target.value)}
              slotProps={{ htmlInput: { min: 1, max: 12 } }}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <TextField
              label={t('timestamp.day')}
              type="number"
              fullWidth
              value={manualTime.day}
              onChange={(e) => handleManualTimeChange('day', e.target.value)}
              slotProps={{ htmlInput: { min: 1, max: getMaxDayInMonth(manualTime.year, manualTime.month) } }}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <TextField
              label={t('timestamp.hour')}
              type="number"
              fullWidth
              value={manualTime.hour}
              onChange={(e) => handleManualTimeChange('hour', e.target.value)}
              slotProps={{ htmlInput: { min: 0, max: 23 } }}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <TextField
              label={t('timestamp.minute')}
              type="number"
              fullWidth
              value={manualTime.minute}
              onChange={(e) => handleManualTimeChange('minute', e.target.value)}
              slotProps={{ htmlInput: { min: 0, max: 59 } }}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <TextField
              label={t('timestamp.second')}
              type="number"
              fullWidth
              value={manualTime.second}
              onChange={(e) => handleManualTimeChange('second', e.target.value)}
              slotProps={{ htmlInput: { min: 0, max: 59 } }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setShowManualSelector(false)}>
          {t('common.cancel')}
        </Button>
        <Button onClick={handleManualTimeConfirm} variant="contained">
          {t('timestamp.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );

  if (isMobile) {
    // Mobile layout
    return (
      <>
        {manualSelectorDialog}
      <Container maxWidth="xs" sx={{ mt: 2, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 } }}>
        <Typography variant="h5" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
          {t('timestamp.title')}
        </Typography>
        
        <Paper elevation={2} sx={{ p: 1.5, mb: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {t('timestamp.currentTimestampMobile')}
          </Typography>
                     <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mb: 1 }}>
             <Typography variant="h6" color="primary">
               {currentTimestamp}
             </Typography>
             <Typography variant="caption" sx={{ color: 'text.secondary' }}>
               {currentTimestampUnit === 'seconds' ? t('timestamp.secondsShort') : t('timestamp.millisecondsShort')}
             </Typography>
             <Tooltip title={copyStatus === 'success' ? t('timestamp.copySuccess') : (copyStatus === 'fail' ? t('timestamp.copyFail') : t('timestamp.copy'))}>
               <IconButton onClick={handleCopyTimestamp} size="small">
                 <ContentCopyIcon fontSize="small" />
               </IconButton>
             </Tooltip>
           </Box>
                     <Button 
             variant="outlined" 
             size="small"
             onClick={toggleCurrentTimestampUnit}
             sx={{ fontSize: '0.75rem' }}
           >
             {currentTimestampUnit === 'seconds' ? t('timestamp.switchToMilliseconds') : t('timestamp.switchToSeconds')}
           </Button>
        </Paper>

        {/* Timestamp to date */}
        <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <AccessTimeIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="subtitle1">
              {t('timestamp.timestampToDate')}
            </Typography>
          </Box>
          
          <TextField
            fullWidth
            value={timestampInput}
            onChange={(e) => setTimestampInput(e.target.value)}
            placeholder={t('timestamp.inputTimestampPlaceholder')}
            variant="outlined"
            size="small"
            sx={{ mb: 2 }}
          />
          
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>{t('timestamp.unit')}</InputLabel>
            <Select
              value={timestampUnit}
              label={t('timestamp.unit')}
              onChange={(e) => setTimestampUnit(e.target.value)}
            >
              <MenuItem value="seconds">{t('timestamp.seconds')}</MenuItem>
              <MenuItem value="milliseconds">{t('timestamp.milliseconds')}</MenuItem>
            </Select>
          </FormControl>
          
          <Button
            fullWidth
            variant="contained"
            onClick={handleTimestampConvert}
            sx={{ mb: 2 }}
          >
            {t('timestamp.convert')}
          </Button>
          
          <TextField
            fullWidth
            value={timestampResult}
            placeholder={t('timestamp.convertResult')}
            InputProps={{ readOnly: true }}
            variant="outlined"
            size="small"
            sx={{ mb: 2 }}
          />
          
          <FormControl fullWidth size="small">
            <InputLabel>{t('timestamp.timezone')}</InputLabel>
            <Select
              value={timestampTimezone}
              label={t('timestamp.timezone')}
              onChange={(e) => setTimestampTimezone(e.target.value)}
            >
              {TIMEZONES.map((tz) => (
                <MenuItem key={tz.value} value={tz.value}>
                  {tz.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Paper>

        {/* Date to timestamp */}
        <Paper elevation={3} sx={{ p: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <EventIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="subtitle1">
              {t('timestamp.dateToTimestamp')}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <TextField
              fullWidth
              value={datetimeInput}
              onChange={(e) => setDatetimeInput(e.target.value)}
              placeholder="2025-06-04 15:57:46"
              variant="outlined"
              size="small"
            />
            <Tooltip title={t('timestamp.selectDateTime')}>
              <IconButton 
                onClick={handleOpenManualSelector}
                sx={{ 
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1
                }}
              >
                <CalendarTodayIcon />
              </IconButton>
            </Tooltip>
          </Box>
          
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>{t('timestamp.timezone')}</InputLabel>
            <Select
              value={datetimeTimezone}
              label={t('timestamp.timezone')}
              onChange={(e) => setDatetimeTimezone(e.target.value)}
            >
              {TIMEZONES.map((tz) => (
                <MenuItem key={tz.value} value={tz.value}>
                  {tz.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Button
            fullWidth
            variant="contained"
            onClick={handleDatetimeConvert}
            sx={{ mb: 2 }}
          >
            {t('timestamp.convert')}
          </Button>
          
          <TextField
            fullWidth
            value={datetimeResult}
            placeholder={t('timestamp.convertResult')}
            InputProps={{ readOnly: true }}
            variant="outlined"
            size="small"
            sx={{ mb: 2 }}
          />
          
          <FormControl fullWidth size="small">
            <InputLabel>{t('timestamp.unit')}</InputLabel>
            <Select
              value={datetimeUnit}
              label={t('timestamp.unit')}
              onChange={(e) => setDatetimeUnit(e.target.value)}
            >
              <MenuItem value="seconds">{t('timestamp.seconds')}</MenuItem>
              <MenuItem value="milliseconds">{t('timestamp.milliseconds')}</MenuItem>
            </Select>
          </FormControl>
        </Paper>
        
        {/* Mobile error snackbar */}
        <Snackbar
          open={showError}
          autoHideDuration={4000}
          onClose={() => setShowError(false)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert 
            onClose={() => setShowError(false)} 
            severity="error" 
            sx={{ width: '100%' }}
          >
            {errorMessage}
          </Alert>
        </Snackbar>
        {/* Mobile copy success/fail snackbar (flash + MUI animation fix) */}
        <Snackbar
          open={copyStatus === 'success' || copyStatus === 'fail'}
          autoHideDuration={2000}
          onClose={() => setCopyStatus('')}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          {(copyStatus === 'success' || copyStatus === 'fail') ? (
            <Alert 
              onClose={() => setCopyStatus('')} 
              severity={copyStatus === 'success' ? 'success' : 'error'}
              sx={{ width: '100%' }}
            >
              {copyStatus === 'success' ? t('timestamp.copySuccess') : t('timestamp.copyFail')}
            </Alert>
          ) : null}
        </Snackbar>

        </Container>
      </>
    );
  }

  // Desktop layout — redesigned per mockup
  // Detect UI language
  const lang = (i18n.language || 'zh').split('-')[0];
  const isWideLang = ['ru', 'fr', 'de'].includes(lang);
  return (
    <>
      {manualSelectorDialog}
    <Container 
      maxWidth={isWideLang ? false : 'lg'} 
      sx={{ mt: 4, px: 3, maxWidth: isWideLang ? '1350px' : '1200px' }}
    >
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
        {t('timestamp.title')}
      </Typography>

      {/* Current timestamp display */}
      <Paper 
        elevation={2} 
        sx={{ 
          p: 3, 
          mb: 4, 
          borderRadius: 2
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" sx={{ color: 'text.primary' }}>
              {t('timestamp.currentTimestampLabel')}
            </Typography>
            <Typography variant="h5" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              {currentTimestamp}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', ml: -0.5 }}>
              {currentTimestampUnit === 'seconds' ? t('timestamp.secondsShort') : t('timestamp.millisecondsShort')}
            </Typography>
            <Tooltip title={copyStatus === 'success' ? t('timestamp.copySuccess') : (copyStatus === 'fail' ? t('timestamp.copyFail') : t('timestamp.copy'))}>
              <IconButton onClick={handleCopyTimestamp} size="small">
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
                         <Button 
               variant="outlined" 
               size="small"
               onClick={toggleCurrentTimestampUnit}
               sx={{ minWidth: 80 }}
             >
               {currentTimestampUnit === 'seconds' ? t('timestamp.switchToMilliseconds') : t('timestamp.switchToSeconds')}
             </Button>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              variant="outlined" 
              onClick={handleStart}
              disabled={isRunning}
              sx={{ minWidth: 80 }}
            >
              {t('timestamp.startButton')}
            </Button>
            <Button 
              variant="outlined" 
              onClick={handleStop}
              disabled={!isRunning}
              sx={{ minWidth: 80 }}
            >
              {t('timestamp.stopButton')}
            </Button>
            <Button variant="outlined" onClick={handleRefresh} sx={{ minWidth: 80 }}>
              {t('timestamp.refreshButton')}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Timestamp to date */}
      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <AccessTimeIcon sx={{ color: 'primary.main' }} />
          <Typography variant="subtitle1" sx={{ minWidth: 150 }}>
            {t('timestamp.timestampToDate')}
          </Typography>
          <TextField
            value={timestampInput}
            onChange={(e) => setTimestampInput(e.target.value)}
            variant="outlined"
            size="medium"
            sx={{ width: 200 }}
          />
          <FormControl size="medium" sx={{ minWidth: 120 }}>
            <Select
              value={timestampUnit}
              onChange={(e) => setTimestampUnit(e.target.value)}
              displayEmpty
            >
              <MenuItem value="seconds">{t('timestamp.seconds')}</MenuItem>
              <MenuItem value="milliseconds">{t('timestamp.milliseconds')}</MenuItem>
            </Select>
          </FormControl>
          <Button 
            variant="contained" 
            onClick={handleTimestampConvert}
            sx={{ minWidth: 80 }}
          >
            {t('timestamp.convert')}
          </Button>
          <TextField
            value={timestampResult}
            placeholder={t('timestamp.convertResult')}
            InputProps={{ readOnly: true }}
            variant="outlined"
            size="medium"
            sx={{ flexGrow: 1 }}
          />
          <FormControl size="medium" sx={{ minWidth: 200 }}>
            <Select
              value={timestampTimezone}
              onChange={(e) => setTimestampTimezone(e.target.value)}
              displayEmpty
            >
              {TIMEZONES.map((tz) => (
                <MenuItem key={tz.value} value={tz.value}>
                  {tz.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Date to timestamp */}
      <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <EventIcon sx={{ color: 'primary.main' }} />
          <Typography variant="subtitle1" sx={{ minWidth: 150 }}>
            {t('timestamp.dateToTimestamp')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              value={datetimeInput}
              onChange={(e) => setDatetimeInput(e.target.value)}
              variant="outlined"
              size="medium"
              sx={{ width: 200 }}
            />
            <Tooltip title={t('timestamp.selectDateTime')}>
              <IconButton 
                onClick={handleOpenManualSelector}
                sx={{ 
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1
                }}
              >
                <CalendarTodayIcon />
              </IconButton>
            </Tooltip>
          </Box>
          <FormControl size="medium" sx={{ minWidth: 200 }}>
            <Select
              value={datetimeTimezone}
              onChange={(e) => setDatetimeTimezone(e.target.value)}
              displayEmpty
            >
              {TIMEZONES.map((tz) => (
                <MenuItem key={tz.value} value={tz.value}>
                  {tz.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button 
            variant="contained" 
            onClick={handleDatetimeConvert}
            sx={{ minWidth: 80 }}
          >
            {t('timestamp.convert')}
          </Button>
          <TextField
            value={datetimeResult}
            placeholder={t('timestamp.convertResult')}
            InputProps={{ readOnly: true }}
            variant="outlined"
            size="medium"
            sx={{ flexGrow: 1 }}
          />
          <FormControl size="medium" sx={{ minWidth: 120 }}>
            <Select
              value={datetimeUnit}
              onChange={(e) => setDatetimeUnit(e.target.value)}
              displayEmpty
            >
              <MenuItem value="seconds">{t('timestamp.seconds')}</MenuItem>
              <MenuItem value="milliseconds">{t('timestamp.milliseconds')}</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>
      
      {/* Error snackbar */}
      <Snackbar
        open={showError}
        autoHideDuration={4000}
        onClose={() => setShowError(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowError(false)} 
          severity="error" 
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </Container>
    </>
  );
};

export default TimestampConverter;