import React, { useState } from 'react';
import { Box, Drawer } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import Header from '../Header';
import SideMenu from '../SideMenu/SideMenu';
import ModuleSettings from '../ModuleSettings';
import Footer from '../Footer';
import DataObjectIcon from '@mui/icons-material/DataObject';
import CodeIcon from '@mui/icons-material/Code';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LinkIcon from '@mui/icons-material/Link';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import DescriptionIcon from '@mui/icons-material/Description';
import EditIcon from '@mui/icons-material/Edit';
import ImageIcon from '@mui/icons-material/Image';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import SecurityIcon from '@mui/icons-material/Security';
import LockIcon from '@mui/icons-material/Lock';
import EnhancedEncryptionIcon from '@mui/icons-material/EnhancedEncryption';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import KeyIcon from '@mui/icons-material/Key';
import LabelIcon from '@mui/icons-material/Label';
import ShareIcon from '@mui/icons-material/Share';
import FilePresentIcon from '@mui/icons-material/FilePresent';
import DevicesIcon from '@mui/icons-material/Devices';
import ShieldIcon from '@mui/icons-material/Shield';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import WifiIcon from '@mui/icons-material/Wifi';
import RouterIcon from '@mui/icons-material/Router';
import LanIcon from '@mui/icons-material/Lan';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import CalculateIcon from '@mui/icons-material/Calculate';
import TimerIcon from '@mui/icons-material/Timer';
import PercentIcon from '@mui/icons-material/Percent';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import SpeedIcon from '@mui/icons-material/Speed';
import TerminalIcon from '@mui/icons-material/Terminal';
import StorageIcon from '@mui/icons-material/Storage';
import TableChartIcon from '@mui/icons-material/TableChart';
import ScheduleIcon from '@mui/icons-material/Schedule';
import EmailIcon from '@mui/icons-material/Email';
import ArticleIcon from '@mui/icons-material/Article';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import TextFormatIcon from '@mui/icons-material/TextFormat';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import SubjectIcon from '@mui/icons-material/Subject';
import TranslateIcon from '@mui/icons-material/Translate';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import InventoryIcon from '@mui/icons-material/Inventory';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';
import AbcIcon from '@mui/icons-material/Abc';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import PhoneIcon from '@mui/icons-material/Phone';
import { setCookie, getCookie } from '../../utils/cookie';
import { useRouter } from 'next/router';

const Layout = ({ onThemeToggle, isDarkMode, children }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();
  const pathname = router.pathname;
  const [mounted, setMounted] = useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  const defaultOrder = ['json', 'base64', 'timestamp', 'urlEncoder', 'password', 'textDiff', 'wordCounter', 'markdownPreview', 'imageCompressor', 'excalidraw', 'uuidGenerator', 'tokenGenerator', 'hashText', 'bcrypt', 'ulidGenerator', 'encryption', 'bip39Generator', 'hmacGenerator', 'rsaKeyPairGenerator', 'passwordStrengthAnalyser', 'pdfSignatureChecker', 'dateTimeConverter', 'integerBaseConverter', 'romanNumeralConverter', 'base64FileConverter', 'colorConverter', 'caseConverter', 'textToNatoAlphabet', 'textToBinary', 'textToUnicode', 'yamlToJsonConverter', 'yamlToToml', 'jsonToYamlConverter', 'jsonToToml', 'tomlToJson', 'tomlToYaml', 'xmlToJson', 'jsonToXml', 'listConverter', 'htmlEntities', 'urlParser', 'deviceInformation', 'basicAuthGenerator', 'metaTagGenerator', 'otpCodeGeneratorAndValidator', 'mimeTypes', 'jwtParser', 'keycodeInfo', 'slugifyString', 'htmlWysiwygEditor', 'userAgentParser', 'httpStatusCodes', 'jsonDiff', 'safelinkDecoder', 'gitMemo', 'randomPortGenerator', 'crontabGenerator', 'jsonMinify', 'jsonToCsv', 'sqlPrettify', 'chmodCalculator', 'dockerRunToDockerComposeConverter', 'xmlFormatter', 'yamlViewer', 'emailNormalizer', 'regexTester', 'regexMemo', 'ipv4SubnetCalculator', 'ipv4AddressConverter', 'ipv4RangeExpander', 'macAddressLookup', 'macAddressGenerator', 'ipv6UlaGenerator', 'qrCodeGenerator', 'wifiQrCodeGenerator', 'svgPlaceholderGenerator', 'cameraRecorder', 'mathEvaluator', 'etaCalculator', 'percentageCalculator', 'chronometer', 'temperatureConverter', 'byteUnitConverter', 'benchmarkBuilder', 'loremIpsumGenerator', 'emojiPicker', 'stringObfuscator', 'numeronymGenerator', 'asciiTextDrawer', 'phoneParserAndFormatter', 'ibanValidatorAndParser'];
  const defaultActiveCategory = 'all';
  const defaultVisible = { json: true, base64: true, timestamp: true, urlEncoder: true, password: true, textDiff: true, wordCounter: true, markdownPreview: true, imageCompressor: true, excalidraw: true, uuidGenerator: true, tokenGenerator: true, hashText: true, bcrypt: true, ulidGenerator: true, encryption: true, bip39Generator: true, hmacGenerator: true, rsaKeyPairGenerator: true, passwordStrengthAnalyser: true, pdfSignatureChecker: true, dateTimeConverter: true, integerBaseConverter: true, romanNumeralConverter: true, base64FileConverter: true, colorConverter: true, caseConverter: true, textToNatoAlphabet: true, textToBinary: true, textToUnicode: true, yamlToJsonConverter: true, yamlToToml: true, jsonToYamlConverter: true, jsonToToml: true, tomlToJson: true, tomlToYaml: true, xmlToJson: true, jsonToXml: true, listConverter: true, htmlEntities: true, urlParser: true, deviceInformation: true, basicAuthGenerator: true, metaTagGenerator: true, otpCodeGeneratorAndValidator: true, mimeTypes: true, jwtParser: true, keycodeInfo: true, slugifyString: true, htmlWysiwygEditor: true, userAgentParser: true, httpStatusCodes: true, jsonDiff: true, safelinkDecoder: true, gitMemo: true, randomPortGenerator: true, crontabGenerator: true, jsonMinify: true, jsonToCsv: true, sqlPrettify: true, chmodCalculator: true, dockerRunToDockerComposeConverter: true, xmlFormatter: true, yamlViewer: true, emailNormalizer: true, regexTester: true, regexMemo: true, ipv4SubnetCalculator: true, ipv4AddressConverter: true, ipv4RangeExpander: true, macAddressLookup: true, macAddressGenerator: true, ipv6UlaGenerator: true, qrCodeGenerator: true, wifiQrCodeGenerator: true, svgPlaceholderGenerator: true, cameraRecorder: true, mathEvaluator: true, etaCalculator: true, percentageCalculator: true, chronometer: true, temperatureConverter: true, byteUnitConverter: true, benchmarkBuilder: true, loremIpsumGenerator: true, emojiPicker: true, stringObfuscator: true, numeronymGenerator: true, asciiTextDrawer: true, phoneParserAndFormatter: true, ibanValidatorAndParser: true };

  const [preferences, setPreferences] = useState(() => {
    if (typeof window === 'undefined') {
      return {
        visibleModules: { ...defaultVisible },
        moduleOrder: [...defaultOrder],
        lockedModule: null,
        activeCategory: defaultActiveCategory,
      };
    }
    // Prefer localStorage (5MB+) over cookie 4KB limit
    // Legacy: one-time migration from cookie
    let raw = null;
    try { raw = localStorage.getItem('userPreferences'); } catch {}
    if (!raw) {
      const fromCookie = getCookie('userPreferences');
      if (fromCookie) {
        raw = fromCookie;
        // Clear legacy cookie after migration
        try { localStorage.setItem('userPreferences', raw); } catch {}
      }
    }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        // --- Patch: auto-add new modules ---
        for (const key of Object.keys(defaultVisible)) {
          if (typeof parsed.visibleModules?.[key] === 'undefined') {
            if (!parsed.visibleModules) parsed.visibleModules = {};
            parsed.visibleModules[key] = true;
          }
        }
        if (!parsed.moduleOrder) parsed.moduleOrder = [...defaultOrder];
        else {
          for (const key of defaultOrder) {
            if (!parsed.moduleOrder.includes(key)) {
              parsed.moduleOrder.push(key);
            }
          }
        }
        if (!parsed.activeCategory) parsed.activeCategory = defaultActiveCategory;
        // --- End patch ---
        return parsed;
      } catch {}
    }
    return {
      visibleModules: { ...defaultVisible },
      moduleOrder: [...defaultOrder],
      lockedModule: null,
      activeCategory: defaultActiveCategory,
    };
  });

  // Persist preferences to localStorage
  React.useEffect(() => {
    try { localStorage.setItem('userPreferences', JSON.stringify(preferences)); } catch {}
  }, [preferences]);

  if (!mounted) return null;

  // Module definitions
  const modules = [
    {
      key: 'json',
      title: t('json.title'),
      description: t('json.description'),
      icon: <DataObjectIcon sx={{ fontSize: 20 }} />,
      path: '/json-formatter',
      category: 'development',
    },
    {
      key: 'base64',
      title: t('base64.title'),
      description: t('base64.description'),
      icon: <CodeIcon sx={{ fontSize: 20 }} />,
      path: '/base64-encode-or-decode',
      category: 'converter',
    },
    {
      key: 'timestamp',
      title: t('timestamp.title'),
      description: t('timestamp.description'),
      icon: <AccessTimeIcon sx={{ fontSize: 20 }} />,
      path: '/timestamp-converter',
      category: 'converter',
    },
    {
      key: 'urlEncoder',
      title: t('urlEncoder.title'),
      description: t('urlEncoder.description'),
      icon: <LinkIcon sx={{ fontSize: 20 }} />,
      path: '/url-encode-or-decode',
      category: 'web',
    },
    {
      key: 'password',
      title: t('password.title'),
      description: t('password.description'),
      icon: <VpnKeyIcon sx={{ fontSize: 20 }} />,
      path: '/password-generator',
      category: 'crypto',
    },
    {
      key: 'textDiff',
      title: t('textDiff.title'),
      description: t('textDiff.description'),
      icon: <CodeIcon sx={{ fontSize: 20 }} />,
      path: '/text-diff-checker',
      category: 'development',
    },
    {
      key: 'wordCounter',
      title: t('wordCounter.title'),
      description: t('wordCounter.description'),
      icon: <TextFieldsIcon sx={{ fontSize: 20 }} />,
      path: '/word-counter',
      category: 'text',
    },
    {
      key: 'markdownPreview',
      title: t('markdownPreview.title'),
      description: t('markdownPreview.description'),
      icon: <DescriptionIcon sx={{ fontSize: 20 }} />,
      path: '/markdown-preview',
      category: 'development',
    },
    {
      key: 'imageCompressor',
      title: t('imageCompressor.title'),
      description: t('imageCompressor.description'),
      icon: <ImageIcon sx={{ fontSize: 20 }} />,
      path: '/image-compressor',
      category: 'images',
    },
    {
      key: 'excalidraw',
      title: t('excalidraw.title'),
      description: t('excalidraw.description'),
      icon: <EditIcon sx={{ fontSize: 20 }} />,
      path: '/excalidraw',
      isExternal: true,
      category: 'development',
    },
    { key: 'uuidGenerator', title: t('uuidGenerator.title'), description: t('uuidGenerator.description'), icon: <FingerprintIcon sx={{ fontSize: 20 }} />, path: '/uuid-generator', category: 'crypto' },
    { key: 'tokenGenerator', title: t('tokenGenerator.title'), description: t('tokenGenerator.description'), icon: <VpnKeyIcon sx={{ fontSize: 20 }} />, path: '/token-generator', category: 'crypto' },
    { key: 'hashText', title: t('hashText.title'), description: t('hashText.description'), icon: <LabelIcon sx={{ fontSize: 20 }} />, path: '/hash-text', category: 'crypto' },
    { key: 'bcrypt', title: t('bcrypt.title'), description: t('bcrypt.description'), icon: <LockIcon sx={{ fontSize: 20 }} />, path: '/bcrypt', category: 'crypto' },
    { key: 'ulidGenerator', title: t('ulidGenerator.title'), description: t('ulidGenerator.description'), icon: <LabelIcon sx={{ fontSize: 20 }} />, path: '/ulid-generator', category: 'crypto' },
    { key: 'encryption', title: t('encryption.title'), description: t('encryption.description'), icon: <EnhancedEncryptionIcon sx={{ fontSize: 20 }} />, path: '/encryption', category: 'crypto' },
    { key: 'bip39Generator', title: t('bip39Generator.title'), description: t('bip39Generator.description'), icon: <AccountBalanceWalletIcon sx={{ fontSize: 20 }} />, path: '/bip39-generator', category: 'crypto' },
    { key: 'hmacGenerator', title: t('hmacGenerator.title'), description: t('hmacGenerator.description'), icon: <ShieldIcon sx={{ fontSize: 20 }} />, path: '/hmac-generator', category: 'crypto' },
    { key: 'rsaKeyPairGenerator', title: t('rsaKeyPairGenerator.title'), description: t('rsaKeyPairGenerator.description'), icon: <KeyIcon sx={{ fontSize: 20 }} />, path: '/rsa-key-pair-generator', category: 'crypto' },
    { key: 'passwordStrengthAnalyser', title: t('passwordStrengthAnalyser.title'), description: t('passwordStrengthAnalyser.description'), icon: <SecurityIcon sx={{ fontSize: 20 }} />, path: '/password-strength-analyser', category: 'crypto' },
    { key: 'pdfSignatureChecker', title: t('pdfSignatureChecker.title'), description: t('pdfSignatureChecker.description'), icon: <PictureAsPdfIcon sx={{ fontSize: 20 }} />, path: '/pdf-signature-checker', category: 'crypto' },
    { key: 'dateTimeConverter', title: t('dateTimeConverter.title'), description: t('dateTimeConverter.description'), icon: <CalendarTodayIcon sx={{ fontSize: 20 }} />, path: '/date-time-converter', category: 'converter' },
    { key: 'integerBaseConverter', title: t('integerBaseConverter.title'), description: t('integerBaseConverter.description'), icon: <CalculateIcon sx={{ fontSize: 20 }} />, path: '/integer-base-converter', category: 'converter' },
    { key: 'romanNumeralConverter', title: t('romanNumeralConverter.title'), description: t('romanNumeralConverter.description'), icon: <HistoryEduIcon sx={{ fontSize: 20 }} />, path: '/roman-numeral-converter', category: 'converter' },
    { key: 'base64FileConverter', title: t('base64FileConverter.title'), description: t('base64FileConverter.description'), icon: <AttachFileIcon sx={{ fontSize: 20 }} />, path: '/base64-file-converter', category: 'converter' },
    { key: 'colorConverter', title: t('colorConverter.title'), description: t('colorConverter.description'), icon: <ColorLensIcon sx={{ fontSize: 20 }} />, path: '/color-converter', category: 'converter' },
    { key: 'caseConverter', title: t('caseConverter.title'), description: t('caseConverter.description'), icon: <TextFormatIcon sx={{ fontSize: 20 }} />, path: '/case-converter', category: 'converter' },
    { key: 'textToNatoAlphabet', title: t('textToNatoAlphabet.title'), description: t('textToNatoAlphabet.description'), icon: <RecordVoiceOverIcon sx={{ fontSize: 20 }} />, path: '/text-to-nato-alphabet', category: 'converter' },
    { key: 'textToBinary', title: t('textToBinary.title'), description: t('textToBinary.description'), icon: <DataObjectIcon sx={{ fontSize: 20 }} />, path: '/text-to-binary', category: 'converter' },
    { key: 'textToUnicode', title: t('textToUnicode.title'), description: t('textToUnicode.description'), icon: <TranslateIcon sx={{ fontSize: 20 }} />, path: '/text-to-unicode', category: 'converter' },
    { key: 'yamlToJsonConverter', title: t('yamlToJsonConverter.title'), description: t('yamlToJsonConverter.description'), icon: <SwapHorizIcon sx={{ fontSize: 20 }} />, path: '/yaml-to-json-converter', category: 'converter' },
    { key: 'yamlToToml', title: t('yamlToToml.title'), description: t('yamlToToml.description'), icon: <SwapHorizIcon sx={{ fontSize: 20 }} />, path: '/yaml-to-toml', category: 'converter' },
    { key: 'jsonToYamlConverter', title: t('jsonToYamlConverter.title'), description: t('jsonToYamlConverter.description'), icon: <SwapHorizIcon sx={{ fontSize: 20 }} />, path: '/json-to-yaml-converter', category: 'converter' },
    { key: 'jsonToToml', title: t('jsonToToml.title'), description: t('jsonToToml.description'), icon: <SwapHorizIcon sx={{ fontSize: 20 }} />, path: '/json-to-toml', category: 'converter' },
    { key: 'tomlToJson', title: t('tomlToJson.title'), description: t('tomlToJson.description'), icon: <SwapHorizIcon sx={{ fontSize: 20 }} />, path: '/toml-to-json', category: 'converter' },
    { key: 'tomlToYaml', title: t('tomlToYaml.title'), description: t('tomlToYaml.description'), icon: <SwapHorizIcon sx={{ fontSize: 20 }} />, path: '/toml-to-yaml', category: 'converter' },
    { key: 'xmlToJson', title: t('xmlToJson.title'), description: t('xmlToJson.description'), icon: <SwapHorizIcon sx={{ fontSize: 20 }} />, path: '/xml-to-json', category: 'converter' },
    { key: 'jsonToXml', title: t('jsonToXml.title'), description: t('jsonToXml.description'), icon: <SwapHorizIcon sx={{ fontSize: 20 }} />, path: '/json-to-xml', category: 'converter' },
    { key: 'listConverter', title: t('listConverter.title'), description: t('listConverter.description'), icon: <FormatListBulletedIcon sx={{ fontSize: 20 }} />, path: '/list-converter', category: 'converter' },
    { key: 'htmlEntities', title: t('htmlEntities.title'), description: t('htmlEntities.description'), icon: <CodeIcon sx={{ fontSize: 20 }} />, path: '/html-entities', category: 'web' },
    { key: 'urlParser', title: t('urlParser.title'), description: t('urlParser.description'), icon: <LinkIcon sx={{ fontSize: 20 }} />, path: '/url-parser', category: 'web' },
    { key: 'deviceInformation', title: t('deviceInformation.title'), description: t('deviceInformation.description'), icon: <DevicesIcon sx={{ fontSize: 20 }} />, path: '/device-information', category: 'web' },
    { key: 'basicAuthGenerator', title: t('basicAuthGenerator.title'), description: t('basicAuthGenerator.description'), icon: <LockIcon sx={{ fontSize: 20 }} />, path: '/basic-auth-generator', category: 'web' },
    { key: 'metaTagGenerator', title: t('metaTagGenerator.title'), description: t('metaTagGenerator.description'), icon: <ShareIcon sx={{ fontSize: 20 }} />, path: '/meta-tag-generator', category: 'web' },
    { key: 'otpCodeGeneratorAndValidator', title: t('otpCodeGeneratorAndValidator.title'), description: t('otpCodeGeneratorAndValidator.description'), icon: <VpnKeyIcon sx={{ fontSize: 20 }} />, path: '/otp-code-generator-and-validator', category: 'web' },
    { key: 'mimeTypes', title: t('mimeTypes.title'), description: t('mimeTypes.description'), icon: <FilePresentIcon sx={{ fontSize: 20 }} />, path: '/mime-types', category: 'web' },
    { key: 'jwtParser', title: t('jwtParser.title'), description: t('jwtParser.description'), icon: <KeyIcon sx={{ fontSize: 20 }} />, path: '/jwt-parser', category: 'web' },
    { key: 'keycodeInfo', title: t('keycodeInfo.title'), description: t('keycodeInfo.description'), icon: <KeyboardIcon sx={{ fontSize: 20 }} />, path: '/keycode-info', category: 'web' },
    { key: 'slugifyString', title: t('slugifyString.title'), description: t('slugifyString.description'), icon: <AbcIcon sx={{ fontSize: 20 }} />, path: '/slugify-string', category: 'web' },
    { key: 'htmlWysiwygEditor', title: t('htmlWysiwygEditor.title'), description: t('htmlWysiwygEditor.description'), icon: <EditIcon sx={{ fontSize: 20 }} />, path: '/html-wysiwyg-editor', category: 'web' },
    { key: 'userAgentParser', title: t('userAgentParser.title'), description: t('userAgentParser.description'), icon: <PhoneAndroidIcon sx={{ fontSize: 20 }} />, path: '/user-agent-parser', category: 'web' },
    { key: 'httpStatusCodes', title: t('httpStatusCodes.title'), description: t('httpStatusCodes.description'), icon: <CodeIcon sx={{ fontSize: 20 }} />, path: '/http-status-codes', category: 'web' },
    { key: 'jsonDiff', title: t('jsonDiff.title'), description: t('jsonDiff.description'), icon: <CompareArrowsIcon sx={{ fontSize: 20 }} />, path: '/json-diff', category: 'web' },
    { key: 'safelinkDecoder', title: t('safelinkDecoder.title'), description: t('safelinkDecoder.description'), icon: <ShieldIcon sx={{ fontSize: 20 }} />, path: '/safelink-decoder', category: 'web' },
    { key: 'gitMemo', title: t('gitMemo.title'), description: t('gitMemo.description'), icon: <TerminalIcon sx={{ fontSize: 20 }} />, path: '/git-memo', category: 'development' },
    { key: 'randomPortGenerator', title: t('randomPortGenerator.title'), description: t('randomPortGenerator.description'), icon: <RouterIcon sx={{ fontSize: 20 }} />, path: '/random-port-generator', category: 'development' },
    { key: 'crontabGenerator', title: t('crontabGenerator.title'), description: t('crontabGenerator.description'), icon: <ScheduleIcon sx={{ fontSize: 20 }} />, path: '/crontab-generator', category: 'development' },
    { key: 'jsonMinify', title: t('jsonMinify.title'), description: t('jsonMinify.description'), icon: <DataObjectIcon sx={{ fontSize: 20 }} />, path: '/json-minify', category: 'development' },
    { key: 'jsonToCsv', title: t('jsonToCsv.title'), description: t('jsonToCsv.description'), icon: <TableChartIcon sx={{ fontSize: 20 }} />, path: '/json-to-csv', category: 'development' },
    { key: 'sqlPrettify', title: t('sqlPrettify.title'), description: t('sqlPrettify.description'), icon: <StorageIcon sx={{ fontSize: 20 }} />, path: '/sql-prettify', category: 'development' },
    { key: 'chmodCalculator', title: t('chmodCalculator.title'), description: t('chmodCalculator.description'), icon: <LockIcon sx={{ fontSize: 20 }} />, path: '/chmod-calculator', category: 'development' },
    { key: 'dockerRunToDockerComposeConverter', title: t('dockerRunToDockerComposeConverter.title'), description: t('dockerRunToDockerComposeConverter.description'), icon: <InventoryIcon sx={{ fontSize: 20 }} />, path: '/docker-run-to-docker-compose-converter', category: 'development' },
    { key: 'xmlFormatter', title: t('xmlFormatter.title'), description: t('xmlFormatter.description'), icon: <CodeIcon sx={{ fontSize: 20 }} />, path: '/xml-formatter', category: 'development' },
    { key: 'yamlViewer', title: t('yamlViewer.title'), description: t('yamlViewer.description'), icon: <CodeIcon sx={{ fontSize: 20 }} />, path: '/yaml-viewer', category: 'development' },
    { key: 'emailNormalizer', title: t('emailNormalizer.title'), description: t('emailNormalizer.description'), icon: <EmailIcon sx={{ fontSize: 20 }} />, path: '/email-normalizer', category: 'development' },
    { key: 'regexTester', title: t('regexTester.title'), description: t('regexTester.description'), icon: <CodeIcon sx={{ fontSize: 20 }} />, path: '/regex-tester', category: 'development' },
    { key: 'regexMemo', title: t('regexMemo.title'), description: t('regexMemo.description'), icon: <ArticleIcon sx={{ fontSize: 20 }} />, path: '/regex-memo', category: 'development' },
    { key: 'ipv4SubnetCalculator', title: t('ipv4SubnetCalculator.title'), description: t('ipv4SubnetCalculator.description'), icon: <LanIcon sx={{ fontSize: 20 }} />, path: '/ipv4-subnet-calculator', category: 'network' },
    { key: 'ipv4AddressConverter', title: t('ipv4AddressConverter.title'), description: t('ipv4AddressConverter.description'), icon: <RouterIcon sx={{ fontSize: 20 }} />, path: '/ipv4-address-converter', category: 'network' },
    { key: 'ipv4RangeExpander', title: t('ipv4RangeExpander.title'), description: t('ipv4RangeExpander.description'), icon: <LanIcon sx={{ fontSize: 20 }} />, path: '/ipv4-range-expander', category: 'network' },
    { key: 'macAddressLookup', title: t('macAddressLookup.title'), description: t('macAddressLookup.description'), icon: <WifiIcon sx={{ fontSize: 20 }} />, path: '/mac-address-lookup', category: 'network' },
    { key: 'macAddressGenerator', title: t('macAddressGenerator.title'), description: t('macAddressGenerator.description'), icon: <WifiIcon sx={{ fontSize: 20 }} />, path: '/mac-address-generator', category: 'network' },
    { key: 'ipv6UlaGenerator', title: t('ipv6UlaGenerator.title'), description: t('ipv6UlaGenerator.description'), icon: <RouterIcon sx={{ fontSize: 20 }} />, path: '/ipv6-ula-generator', category: 'network' },
    { key: 'qrCodeGenerator', title: t('qrCodeGenerator.title'), description: t('qrCodeGenerator.description'), icon: <QrCode2Icon sx={{ fontSize: 20 }} />, path: '/qr-code-generator', category: 'images' },
    { key: 'wifiQrCodeGenerator', title: t('wifiQrCodeGenerator.title'), description: t('wifiQrCodeGenerator.description'), icon: <WifiIcon sx={{ fontSize: 20 }} />, path: '/wifi-qr-code-generator', category: 'images' },
    { key: 'svgPlaceholderGenerator', title: t('svgPlaceholderGenerator.title'), description: t('svgPlaceholderGenerator.description'), icon: <ImageIcon sx={{ fontSize: 20 }} />, path: '/svg-placeholder-generator', category: 'images' },
    { key: 'cameraRecorder', title: t('cameraRecorder.title'), description: t('cameraRecorder.description'), icon: <PhotoCameraIcon sx={{ fontSize: 20 }} />, path: '/camera-recorder', category: 'images' },
    { key: 'mathEvaluator', title: t('mathEvaluator.title'), description: t('mathEvaluator.description'), icon: <CalculateIcon sx={{ fontSize: 20 }} />, path: '/math-evaluator', category: 'math' },
    { key: 'etaCalculator', title: t('etaCalculator.title'), description: t('etaCalculator.description'), icon: <TimerIcon sx={{ fontSize: 20 }} />, path: '/eta-calculator', category: 'math' },
    { key: 'percentageCalculator', title: t('percentageCalculator.title'), description: t('percentageCalculator.description'), icon: <PercentIcon sx={{ fontSize: 20 }} />, path: '/percentage-calculator', category: 'math' },
    { key: 'chronometer', title: t('chronometer.title'), description: t('chronometer.description'), icon: <TimerIcon sx={{ fontSize: 20 }} />, path: '/chronometer', category: 'math' },
    { key: 'temperatureConverter', title: t('temperatureConverter.title'), description: t('temperatureConverter.description'), icon: <ThermostatIcon sx={{ fontSize: 20 }} />, path: '/temperature-converter', category: 'math' },
    { key: 'byteUnitConverter', title: t('byteUnitConverter.title'), description: t('byteUnitConverter.description'), icon: <StorageIcon sx={{ fontSize: 20 }} />, path: '/byte-unit-converter', category: 'converter' },
    { key: 'benchmarkBuilder', title: t('benchmarkBuilder.title'), description: t('benchmarkBuilder.description'), icon: <SpeedIcon sx={{ fontSize: 20 }} />, path: '/benchmark-builder', category: 'math' },
    { key: 'loremIpsumGenerator', title: t('loremIpsumGenerator.title'), description: t('loremIpsumGenerator.description'), icon: <ArticleIcon sx={{ fontSize: 20 }} />, path: '/lorem-ipsum-generator', category: 'text' },
    { key: 'emojiPicker', title: t('emojiPicker.title'), description: t('emojiPicker.description'), icon: <EmojiEmotionsIcon sx={{ fontSize: 20 }} />, path: '/emoji-picker', category: 'text' },
    { key: 'stringObfuscator', title: t('stringObfuscator.title'), description: t('stringObfuscator.description'), icon: <VisibilityOffIcon sx={{ fontSize: 20 }} />, path: '/string-obfuscator', category: 'text' },
    { key: 'numeronymGenerator', title: t('numeronymGenerator.title'), description: t('numeronymGenerator.description'), icon: <SubjectIcon sx={{ fontSize: 20 }} />, path: '/numeronym-generator', category: 'text' },
    { key: 'asciiTextDrawer', title: t('asciiTextDrawer.title'), description: t('asciiTextDrawer.description'), icon: <TextFormatIcon sx={{ fontSize: 20 }} />, path: '/ascii-text-drawer', category: 'text' },
    { key: 'phoneParserAndFormatter', title: t('phoneParserAndFormatter.title'), description: t('phoneParserAndFormatter.description'), icon: <PhoneIcon sx={{ fontSize: 20 }} />, path: '/phone-parser-and-formatter', category: 'text' },
    { key: 'ibanValidatorAndParser', title: t('ibanValidatorAndParser.title'), description: t('ibanValidatorAndParser.description'), icon: <AccountBalanceIcon sx={{ fontSize: 20 }} />, path: '/iban-validator-and-parser', category: 'text' },
  ];

  const handleGoHome = () => {
    setPreferences(prev => ({
      ...prev,
      lockedModule: null
    }));
    router.push('/');
  };

  const handleModuleToggle = (moduleKey) => {
    setPreferences(prev => ({
      ...prev,
      visibleModules: {
        ...prev.visibleModules,
        [moduleKey]: !prev.visibleModules[moduleKey]
      }
    }));
  };

  const handleToggleAll = (value) => {
    setPreferences(prev => {
      const newVisible = {};
      for (const key of Object.keys(prev.visibleModules)) {
        newVisible[key] = value;
      }
      return { ...prev, visibleModules: newVisible };
    });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header 
        onMenuClick={() => setDrawerOpen(true)}
        onGoHome={handleGoHome}
        onThemeToggle={onThemeToggle}
        isDarkMode={isDarkMode}
        modules={modules}
        moduleOrder={preferences.moduleOrder}
        visibleModules={preferences.visibleModules}
        activeCategory={preferences.activeCategory || 'all'}
        onCategoryChange={(cat) => setPreferences(prev => ({ ...prev, activeCategory: cat }))}
      />
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { backgroundColor: theme => theme.palette.background.default } }}
      >
        <SideMenu
          onGoHome={handleGoHome}
          onClose={() => setDrawerOpen(false)}
          activeCategory={preferences.activeCategory || 'all'}
          onCategoryChange={(cat) => setPreferences(prev => ({ ...prev, activeCategory: cat }))}
        />
      </Drawer>
      <Box sx={{
        p: 0,
        flexGrow: 1,
        display: 'flex',
        flexDirection: {
          xs: 'column',
          md: 'row',
        },
        gap: 0,
        minHeight: 'calc(100vh - 64px - 56px)', // 64px AppBar, 56px Footer
        background: theme => theme.palette.background.default,
      }}>
        {/* Left module settings panel */}
        {pathname === '/' && (
          <ModuleSettings 
            modules={modules}
            visibleModules={preferences.visibleModules}
            onModuleToggle={handleModuleToggle}
            onToggleAll={handleToggleAll}
          />
        )}
        {/* Divider — vertical on desktop; mobile uses panel border */}
        {pathname === '/' && (
          <Box sx={{
            display: { xs: 'none', md: 'block' },
            width: '1px',
            background: theme => theme.palette.divider,
            alignSelf: 'stretch',
            flexShrink: 0,
          }} />
        )}
        {/* Main content */}
        <Box sx={{ flexGrow: 1 }}>
          {React.cloneElement(children, {
            preferences,
            setPreferences,
            visibleModules: preferences.visibleModules,
            modules,
            moduleOrder: preferences.moduleOrder,
          })}
        </Box>
      </Box>
      {pathname === '/' && <Footer />}
    </Box>
  );
};

export default Layout; 