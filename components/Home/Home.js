import React, { useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import { 
  Container,
} from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import DraggableModules from './DraggableModules';

// Route configuration
const ROUTES = [
  {
    key: 'json',
    path: '/json-formatter'
  },
  {
    key: 'base64',
    path: '/base64-encode-or-decode'
  },
  {
    key: 'timestamp',
    path: '/timestamp-converter'
  },
  {
    key: 'urlEncoder',
    path: '/url-encode-or-decode'
  },
  {
    key: 'password',
    path: '/password-generator'
  },
  {
    key: 'textDiff',
    path: '/text-diff-checker'
  },
  {
    key: 'wordCounter',
    path: '/word-counter'
  },
  {
    key: 'markdownPreview',
    path: '/markdown-preview'
  },
  {
    key: 'imageCompressor',
    path: '/image-compressor'
  },
  { key: 'excalidraw', path: '/excalidraw' },
  { key: 'uuidGenerator', path: '/uuid-generator' },
  { key: 'tokenGenerator', path: '/token-generator' },
  { key: 'hashText', path: '/hash-text' },
  { key: 'bcrypt', path: '/bcrypt' },
  { key: 'ulidGenerator', path: '/ulid-generator' },
  { key: 'encryption', path: '/encryption' },
  { key: 'bip39Generator', path: '/bip39-generator' },
  { key: 'hmacGenerator', path: '/hmac-generator' },
  { key: 'rsaKeyPairGenerator', path: '/rsa-key-pair-generator' },
  { key: 'passwordStrengthAnalyser', path: '/password-strength-analyser' },
  { key: 'pdfSignatureChecker', path: '/pdf-signature-checker' },
  { key: 'dateTimeConverter', path: '/date-time-converter' },
  { key: 'integerBaseConverter', path: '/integer-base-converter' },
  { key: 'romanNumeralConverter', path: '/roman-numeral-converter' },
  { key: 'base64FileConverter', path: '/base64-file-converter' },
  { key: 'colorConverter', path: '/color-converter' },
  { key: 'caseConverter', path: '/case-converter' },
  { key: 'textToNatoAlphabet', path: '/text-to-nato-alphabet' },
  { key: 'textToBinary', path: '/text-to-binary' },
  { key: 'textToUnicode', path: '/text-to-unicode' },
  { key: 'yamlToJsonConverter', path: '/yaml-to-json-converter' },
  { key: 'yamlToToml', path: '/yaml-to-toml' },
  { key: 'jsonToYamlConverter', path: '/json-to-yaml-converter' },
  { key: 'jsonToToml', path: '/json-to-toml' },
  { key: 'tomlToJson', path: '/toml-to-json' },
  { key: 'tomlToYaml', path: '/toml-to-yaml' },
  { key: 'xmlToJson', path: '/xml-to-json' },
  { key: 'jsonToXml', path: '/json-to-xml' },
  { key: 'listConverter', path: '/list-converter' },
  { key: 'htmlEntities', path: '/html-entities' },
  { key: 'urlParser', path: '/url-parser' },
  { key: 'deviceInformation', path: '/device-information' },
  { key: 'basicAuthGenerator', path: '/basic-auth-generator' },
  { key: 'metaTagGenerator', path: '/meta-tag-generator' },
  { key: 'otpCodeGeneratorAndValidator', path: '/otp-code-generator-and-validator' },
  { key: 'mimeTypes', path: '/mime-types' },
  { key: 'jwtParser', path: '/jwt-parser' },
  { key: 'keycodeInfo', path: '/keycode-info' },
  { key: 'slugifyString', path: '/slugify-string' },
  { key: 'htmlWysiwygEditor', path: '/html-wysiwyg-editor' },
  { key: 'userAgentParser', path: '/user-agent-parser' },
  { key: 'httpStatusCodes', path: '/http-status-codes' },
  { key: 'jsonDiff', path: '/json-diff' },
  { key: 'safelinkDecoder', path: '/safelink-decoder' },
  { key: 'gitMemo', path: '/git-memo' },
  { key: 'randomPortGenerator', path: '/random-port-generator' },
  { key: 'crontabGenerator', path: '/crontab-generator' },
  { key: 'jsonMinify', path: '/json-minify' },
  { key: 'jsonToCsv', path: '/json-to-csv' },
  { key: 'sqlPrettify', path: '/sql-prettify' },
  { key: 'chmodCalculator', path: '/chmod-calculator' },
  { key: 'dockerRunToDockerComposeConverter', path: '/docker-run-to-docker-compose-converter' },
  { key: 'xmlFormatter', path: '/xml-formatter' },
  { key: 'yamlViewer', path: '/yaml-viewer' },
  { key: 'emailNormalizer', path: '/email-normalizer' },
  { key: 'regexTester', path: '/regex-tester' },
  { key: 'regexMemo', path: '/regex-memo' },
  { key: 'ipv4SubnetCalculator', path: '/ipv4-subnet-calculator' },
  { key: 'ipv4AddressConverter', path: '/ipv4-address-converter' },
  { key: 'ipv4RangeExpander', path: '/ipv4-range-expander' },
  { key: 'macAddressLookup', path: '/mac-address-lookup' },
  { key: 'macAddressGenerator', path: '/mac-address-generator' },
  { key: 'ipv6UlaGenerator', path: '/ipv6-ula-generator' },
  { key: 'qrCodeGenerator', path: '/qr-code-generator' },
  { key: 'wifiQrCodeGenerator', path: '/wifi-qr-code-generator' },
  { key: 'svgPlaceholderGenerator', path: '/svg-placeholder-generator' },
  { key: 'cameraRecorder', path: '/camera-recorder' },
  { key: 'mathEvaluator', path: '/math-evaluator' },
  { key: 'etaCalculator', path: '/eta-calculator' },
  { key: 'percentageCalculator', path: '/percentage-calculator' },
  { key: 'chronometer', path: '/chronometer' },
  { key: 'temperatureConverter', path: '/temperature-converter' },
  { key: 'byteUnitConverter', path: '/byte-unit-converter' },
  { key: 'benchmarkBuilder', path: '/benchmark-builder' },
  { key: 'loremIpsumGenerator', path: '/lorem-ipsum-generator' },
  { key: 'emojiPicker', path: '/emoji-picker' },
  { key: 'stringObfuscator', path: '/string-obfuscator' },
  { key: 'numeronymGenerator', path: '/numeronym-generator' },
  { key: 'asciiTextDrawer', path: '/ascii-text-drawer' },
  { key: 'phoneParserAndFormatter', path: '/phone-parser-and-formatter' },
  { key: 'ibanValidatorAndParser', path: '/iban-validator-and-parser' },
];

const Home = ({ preferences, setPreferences, visibleModules, modules, moduleOrder }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { lockedModule } = preferences;
  const activeCategory = preferences.activeCategory || 'all';

  // Filter modules and order by category
  const filteredModules = useMemo(() => {
    if (activeCategory === 'all') return modules || [];
    return (modules || []).filter(m => m.category === activeCategory);
  }, [modules, activeCategory]);

  const filteredKeys = useMemo(() => new Set(filteredModules.map(m => m.key)), [filteredModules]);

  const displayModuleOrder = useMemo(() => {
    if (activeCategory === 'all') return moduleOrder || [];
    return (moduleOrder || []).filter(k => filteredKeys.has(k));
  }, [moduleOrder, activeCategory, filteredKeys]);

  // Drag reorder: rebuild full moduleOrder when a category filter is active
  const handleOrderChange = (newFilteredOrder) => {
    if (activeCategory === 'all') {
      setPreferences(prev => ({ ...prev, moduleOrder: newFilteredOrder }));
    } else {
      const fullOrder = [...(moduleOrder || [])];
      let filteredIdx = 0;
      for (let i = 0; i < fullOrder.length; i++) {
        if (filteredKeys.has(fullOrder[i])) {
          fullOrder[i] = newFilteredOrder[filteredIdx++];
        }
      }
      setPreferences(prev => ({ ...prev, moduleOrder: fullOrder }));
    }
  };

  // Memoize routes with i18n labels
  const routes = useMemo(() => ROUTES.map(route => ({
    ...route,
    title: t(`${route.key}.title`),
    description: t(`${route.key}.description`)
  })), [t]);

  // Toggle locked module
  const handleLockToggle = (moduleKey) => {
    setPreferences(prev => ({
      ...prev,
      lockedModule: prev.lockedModule === moduleKey ? null : moduleKey,
    }));
  };

  // Auto-navigate to locked module
  useEffect(() => {
    if (lockedModule && router.pathname === '/') {
      const targetRoute = (modules || []).find(route => route.key === lockedModule);
      if (targetRoute) {
        router.replace(targetRoute.path);
      }
    }
  }, [lockedModule, router, modules]);

  return (
    <Container maxWidth={false} sx={{ mt: 3, px: { xs: 2, sm: 4 } }}>
      {/* Draggable module cards; drag logic lives in DraggableModules */}
      <DraggableModules
        modules={filteredModules}
        moduleOrder={displayModuleOrder}
        visibleModules={visibleModules}
        lockedModule={lockedModule}
        setPreferences={setPreferences}
        handleLockToggle={handleLockToggle}
        onOrderChange={handleOrderChange}
      />
    </Container>
  );
};

export default Home; 