import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import { setCookie, getCookie } from '../utils/cookie';

const Container = styled.div`
  display: flex;
  gap: 20px;
  padding: 20px;
  height: ${props => props.$isFullscreen ? '100vh' : 'calc(100vh - 48px)'};
  background-color: ${props => props.$bgColor || '#f5f5f5'};
  align-items: stretch;
  ${props => props.$isFullscreen && `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
  `}
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
    background: ${props => props.$scrollBg || '#e5e7eb'};
  }
  &::-webkit-scrollbar-thumb {
    background: ${props => props.$scrollThumb || '#bdbdbd'};
    border-radius: 8px;
  }
  &::-webkit-scrollbar-corner {
    background: ${props => props.$scrollBg || '#e5e7eb'};
  }
  @media (max-width: 600px) { /* Mobile styles */
    flex-direction: column;
    gap: 10px;
    padding: 8px;
    height: 100vh;
    ${props => props.$isFullscreen && `overflow: auto;`}
  }
`;

const ContainerWrapper = styled.div`
  width: ${props => props.$isFullscreen ? '100vw' : '100vw'};
  @media (max-width: 600px) { /* Mobile styles */
    width: 100vw;
    min-width: 0;
    padding: 0;
  }
`;

const TextArea = styled.textarea`
  flex: 0.4;
  padding: 15px;
  border: 1.5px solid ${props => props.$borderColor || '#ddd'};
  border-radius: 8px;
  font-family: 'Monaco', monospace;
  font-size: 14px;
  resize: none;
  background-color: ${props => props.$bgColor || 'white'};
  color: ${props => props.$color || '#1f2328'};
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow-y: auto;
  min-height: 0;
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
    background: ${props => props.$scrollBg || '#e5e7eb'};
  }
  &::-webkit-scrollbar-thumb {
    background: ${props => props.$scrollThumb || '#bdbdbd'};
    border-radius: 8px;
  }
  &::-webkit-scrollbar-corner {
    background: ${props => props.$scrollBg || '#e5e7eb'};
  }
  &:focus {
    outline: none !important;
    border: 1.5px solid ${props => props.$focusBorderColor || props.$borderColor || '#ddd'};
    box-shadow: none !important;
  }
  &::-moz-focus-inner {
    border: 0;
  }
  @media (max-width: 600px) { /* Mobile styles */
    font-size: 13px;
    padding: 10px;
    min-height: 120px;
    width: 100%;
    flex: unset;
  }
`;

const OutputContainer = styled.div`
  flex: 0.6;
  display: flex;
  flex-direction: column;
  min-width: 0;
  align-items: stretch;
  @media (max-width: 600px) { /* Mobile styles */
    flex: unset;
    width: 100%;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  position: relative;
  ${props => props.$isFullscreen ? 'padding-top: 13px;' : ''}
  @media (max-width: 600px) { /* Mobile styles */
    gap: 6px;
    margin-bottom: 6px;
    flex-wrap: wrap;
  }
`;

const IconButton = styled.button`
  width: 32px;
  height: 32px;
  border: 1px solid ${props => props.$borderColor || '#ddd'};
  border-radius: 4px;
  background-color: ${props => props.$bgColor || 'white'};
  color: ${props => props.$color || '#666'};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  position: relative;

  &:hover {
    background-color: ${props => props.$hoverBgColor || '#f5f5f5'};
    color: ${props => props.$hoverColor || '#333'};
  }

  svg {
    width: 16px;
    height: 16px;
  }
  @media (max-width: 600px) { /* Mobile styles */
    width: 28px;
    height: 28px;
    svg {
      width: 14px;
      height: 14px;
    }
  }
`;

const Tooltip = styled.div`
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #333;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  pointer-events: none;
  opacity: ${props => props.$show ? 1 : 0};
  visibility: ${props => props.$show ? 'visible' : 'hidden'};
  transition: opacity 0.2s, visibility 0.2s, transform 0.2s;
  transform: translate(-50%, ${props => props.$show ? '0' : '10px'});

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    margin-left: -5px;
    border-width: 5px;
    border-style: solid;
    border-color: #333 transparent transparent transparent;
  }
`;

const ButtonWrapper = styled.div`
  position: relative;
`;

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
);

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

const CompressIcon = () => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2">
    {/* Top arrow pointing down */}
    <polyline points="10,4 16,10 22,4" />
    {/* Bottom arrow pointing up */}
    <polyline points="10,28 16,22 22,28" />
    {/* Two horizontal lines */}
    <line x1="4" y1="12" x2="28" y2="12" />
    <line x1="4" y1="20" x2="28" y2="20" />
  </svg>
);

const FormatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 6h16"/>
    <path d="M4 12h12"/>
    <path d="M4 18h8"/>
  </svg>
);

// Fullscreen icon
const FullscreenIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    {/* Top-left arrow */}
    <line x1="10" y1="10" x2="3" y2="3" />
    <polyline points="6,3 3,3 3,6" />
    {/* Top-right arrow */}
    <line x1="14" y1="10" x2="21" y2="3" />
    <polyline points="18,3 21,3 21,6" />
    {/* Bottom-left arrow */}
    <line x1="10" y1="14" x2="3" y2="21" />
    <polyline points="3,18 3,21 6,21" />
    {/* Bottom-right arrow */}
    <line x1="14" y1="14" x2="21" y2="21" />
    <polyline points="18,21 21,21 21,18" />
  </svg>
);

// Exit fullscreen icon
const ExitFullscreenIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    {/* Top-left arrow */}
    <line x1="3" y1="3" x2="10" y2="10" />
    <polyline points="7,10 10,10 10,7" />
    {/* Top-right arrow */}
    <line x1="21" y1="3" x2="14" y2="10" />
    <polyline points="17,10 14,10 14,7" />
    {/* Bottom-left arrow */}
    <line x1="3" y1="21" x2="10" y2="14" />
    <polyline points="7,14 10,14 10,17" />
    {/* Bottom-right arrow */}
    <line x1="21" y1="21" x2="14" y2="14" />
    <polyline points="17,14 14,14 14,17" />
  </svg>
);

const CheckboxWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
  height: 32px;
  border: 1px solid ${props => props.$borderColor || '#ddd'};
  border-radius: 4px;
  background-color: ${props => props.$bgColor || 'white'};
  color: ${props => props.$color || '#666'};
  font-size: 12px;
  white-space: nowrap;
  user-select: none;
  cursor: pointer;

  &:hover {
    background-color: ${props => props.$hoverBgColor || '#f5f5f5'};
  }

  @media (max-width: 600px) {
    height: 28px;
    font-size: 11px;
    padding: 0 6px;
    gap: 4px;
  }
`;

const Checkbox = styled.input`
  margin: 0;
  cursor: pointer;
  accent-color: ${props => props.$accentColor || '#1976d2'};
`;

const CheckboxLabel = styled.label`
  cursor: pointer;
  font-size: inherit;
  color: inherit;
  margin: 0;
`;

const JsonOutputWrapper = styled.div`
  position: relative;
  flex-grow: 1;
  flex-shrink: 1;
  min-width: 0;
  overflow-y: auto;
  display: block;
  min-height: 0;
  align-self: stretch;
  background-color: ${props => props.$bgColor || 'white'};
  border: 1px solid ${props => props.$borderColor || '#ddd'};
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding-top: 12px;
  padding-bottom: 12px;
  box-sizing: border-box;
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
    background: ${props => props.$scrollBg || '#e5e7eb'};
  }
  &::-webkit-scrollbar-thumb {
    background: ${props => props.$scrollThumb || '#bdbdbd'};
    border-radius: 8px;
  }
  &::-webkit-scrollbar-corner {
    background: ${props => props.$scrollBg || '#e5e7eb'};
  }
  @media (max-width: 600px) { /* Mobile styles */
    padding-top: 12px;
    padding-bottom: 12px;
    padding-left: 0;
    padding-right: 0;
    min-height: 360px;
    font-size: 13px;
  }
`;

const ColoredSpan = styled.span`
  color: ${props => props.color};
`;

const TypeIndicator = styled.span`
  color: ${props => props.$color || '#888'};
  cursor: pointer;
  user-select: none;
  &:hover {
    color: ${props => props.$hoverColor || '#666'};
  }
`;

const CollapseButton = styled.span`
  display: inline-block;
  width: 20px;
  height: 20px;
  line-height: 20px;
  text-align: center;
  cursor: pointer;
  color: ${props => props.$color || '#666'};
  user-select: none;
  &:hover {
    color: ${props => props.$hoverColor || '#333'};
  }
`;

const CollapsibleValue = ({ node, type, length, level, onToggleCollapse, children }) => {
  const toggleCollapse = () => {
    node._collapsed = !node._collapsed;
    if (onToggleCollapse) onToggleCollapse();
  };
  return (
    <span style={{ whiteSpace: 'pre' }}>
      <CollapseButton onClick={toggleCollapse}>
        {node._collapsed ? '+' : '-'}
      </CollapseButton>
      <TypeIndicator onClick={toggleCollapse}>
        {node._collapsed && (
          <>
            {type}{length !== undefined ? `[${length}]` : ''}
            {type === 'Array' ? ' [...]' : ' {...}'}
          </>
        )}
      </TypeIndicator>
      {!node._collapsed && children}
    </span>
  );
};

const ClearIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3-3h6M4 6h16"/>
  </svg>
);

const LineNumbersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <text x="3" y="8" fontSize="12" fill="currentColor" dominantBaseline="middle">1</text>
    <line x1="13" y1="8" x2="22" y2="8" stroke="currentColor" strokeWidth="1.5"/>
    <text x="3" y="20" fontSize="12" fill="currentColor" dominantBaseline="middle">2</text>
    <line x1="13" y1="20" x2="22" y2="20" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);

// Custom JSON parser that preserves raw string segments
function parseJsonWithRaw(jsonStr) {
  let i = 0;
  function skipWhitespace() {
    while (jsonStr[i] === ' ' || jsonStr[i] === '\n' || jsonStr[i] === '\r' || jsonStr[i] === '\t') i++;
  }
  function parseValue() {
    skipWhitespace();
    if (jsonStr[i] === '{') {
      let start = i;
      i++;
      let children = [];
      skipWhitespace();
      if (jsonStr[i] === '}') {
        i++;
        return { type: 'object', raw: jsonStr.slice(start, i), children: [] };
      }
      while (true) {
        skipWhitespace();
        let key = parseValue();
        skipWhitespace();
        if (jsonStr[i] !== ':') throw new Error('Expected : at ' + i);
        i++;
        let value = parseValue();
        children.push({ key, value });
        skipWhitespace();
        if (jsonStr[i] === '}') {
          i++;
          break;
        }
        if (i >= jsonStr.length) throw new Error('Missing closing brace } at end of input');
        if (jsonStr[i] !== ',') throw new Error('Expected , at ' + i);
        i++;
      }
      return { type: 'object', raw: jsonStr.slice(start, i), children };
    }
    if (jsonStr[i] === '[') {
      let start = i;
      i++;
      let children = [];
      skipWhitespace();
      if (jsonStr[i] === ']') {
        i++;
        return { type: 'array', raw: jsonStr.slice(start, i), children: [] };
      }
      while (true) {
        let value = parseValue();
        children.push(value);
        skipWhitespace();
        if (jsonStr[i] === ']') {
          i++;
          break;
        }
        if (i >= jsonStr.length) throw new Error('Missing closing bracket ] at end of input');
        if (jsonStr[i] !== ',') throw new Error('Expected , at ' + i);
        i++;
      }
      return { type: 'array', raw: jsonStr.slice(start, i), children };
    }
    if (jsonStr[i] === '"') {
      let start = i;
      i++;
      while (i < jsonStr.length) {
        if (jsonStr[i] === '"' && jsonStr[i - 1] !== '\\') {
          i++;
          break;
        }
        i++;
      }
      let raw = jsonStr.slice(start, i);
      return { type: 'string', raw };
    }
    // number, true, false, null
    let start = i;
    if (/[-0-9]/.test(jsonStr[i])) {
      while (i < jsonStr.length && /[0-9eE+\-.]/.test(jsonStr[i])) i++;
      return { type: 'number', raw: jsonStr.slice(start, i) };
    }
    if (jsonStr.startsWith('true', i)) {
      i += 4;
      return { type: 'boolean', raw: 'true' };
    }
    if (jsonStr.startsWith('false', i)) {
      i += 5;
      return { type: 'boolean', raw: 'false' };
    }
    if (jsonStr.startsWith('null', i)) {
      i += 4;
      return { type: 'null', raw: 'null' };
    }
    // Attach position when throwing parse errors
    const error = new Error('Unexpected token at ' + i);
    error.position = i; // Expose position on the error object
    throw error;
  }
  return parseValue();
}

// Build formatted string without collapse markers (for copy)
const buildFormattedStringWithoutCollapse = (node, level = 0) => {
  if (!node) return '';

  const indent = '  '.repeat(level);

  if (node.type === 'object') {
    if (node.children.length === 0) return '{}';
    const content = node.children.map((pair, idx) => {
      const keyString = pair.key.raw; // Key uses raw string (quotes included)
      const valueString = buildFormattedStringWithoutCollapse(pair.value, level + 1);
      return `${indent}  ${keyString}: ${valueString}${idx < node.children.length - 1 ? ',' : ''}`;
    }).join('\n');
    return `{\n${content}\n${indent}}`;
  }
  if (node.type === 'array') {
    if (node.children.length === 0) return '[]';
    const content = node.children.map((item, idx) => {
      const itemString = buildFormattedStringWithoutCollapse(item, level + 1);
      return `${indent}  ${itemString}${idx < node.children.length - 1 ? ',' : ''}`;
    }).join('\n');
    return `[\n${content}\n${indent}]`;
  }
  // Primitives: return raw string representation
  return node.raw;
};

// Process escape sequences in strings
const processEscapeChars = (str, preserveEscape) => {
  if (!preserveEscape && str.startsWith('"') && str.endsWith('"')) {
    try {
      // Parse string content and unescape when requested
      const parsed = JSON.parse(str);
      return `"${parsed}"`;
    } catch (e) {
      // On parse failure, return the raw string
      return str;
    }
  }
  return str;
};

// ========== One div per line — recursive render =============
function renderRawAstToLines(node, level = 0, lines = [], prefix = '', handleToggleCollapse, isLast = true, preserveEscape = true) {
  const indent = 20;
  if (!node) return lines;
  if (node.type === 'object') {
    if (node.children.length === 0) {
      lines.push(<div key={prefix + 'obj-empty'} style={{marginLeft: level * indent}}>{'{ }'}{!isLast ? ',' : ''}</div>);
      return lines;
    }
    if (node._collapsed) {
      lines.push(
        <div key={prefix + 'obj-collapsed'} style={{marginLeft: level * indent}}>
          <CollapsibleValue node={node} type="Object" length={node.children.length} onToggleCollapse={handleToggleCollapse} />
          {!isLast ? ',' : ''}
        </div>
      );
      return lines;
    }
    lines.push(
      <div key={prefix + 'obj-open'} style={{marginLeft: level * indent}}>
        <CollapsibleValue node={node} type="Object" length={node.children.length} onToggleCollapse={handleToggleCollapse}>
          {'{'}
        </CollapsibleValue>
      </div>
    );
    node.children.forEach((pair, idx) => {
      const keyNode = <ColoredSpan color="#881391">{pair.key.raw}</ColoredSpan>;
      const value = pair.value;
      const isLastChild = idx === node.children.length - 1;
      if (["string","number","boolean","null"].includes(value.type)) {
        let valueNode;
        if (value.type === 'string') valueNode = <ColoredSpan color="#22a34f">{processEscapeChars(value.raw, preserveEscape)}</ColoredSpan>;
        else if (value.type === 'number') valueNode = <ColoredSpan color="#1a73e8">{value.raw}</ColoredSpan>;
        else if (value.type === 'boolean') valueNode = <ColoredSpan color="#986801">{value.raw}</ColoredSpan>;
        else if (value.type === 'null') valueNode = <ColoredSpan color="#986801">null</ColoredSpan>;
        lines.push(
          <div key={prefix + 'obj' + idx} style={{marginLeft: (level + 1) * indent}}>
            {keyNode}: {valueNode}{!isLastChild ? ',' : ''}
          </div>
        );
      } else {
        lines.push(
          <div key={prefix + 'obj' + idx + '-key'} style={{marginLeft: (level + 1) * indent}}>
            {keyNode}: 
          </div>
        );
        const valueLines = [];
        renderRawAstToLines(value, level + 1, valueLines, prefix + 'obj' + idx + '-', handleToggleCollapse, isLastChild, preserveEscape);
        lines.push(...valueLines);
      }
    });
    lines.push(<div key={prefix + 'obj-close'} style={{marginLeft: level * indent}}>{'}'}{!isLast ? ',' : ''}</div>);
    return lines;
  }
  if (node.type === 'array') {
    if (node.children.length === 0) {
      lines.push(<div key={prefix + 'arr-empty'} style={{marginLeft: level * indent}}>{'[ ]'}{!isLast ? ',' : ''}</div>);
      return lines;
    }
    if (node._collapsed) {
      lines.push(
        <div key={prefix + 'arr-collapsed'} style={{marginLeft: level * indent}}>
          <CollapsibleValue node={node} type="Array" length={node.children.length} onToggleCollapse={handleToggleCollapse} />
          {!isLast ? ',' : ''}
        </div>
      );
      return lines;
    }
    lines.push(
      <div key={prefix + 'arr-open'} style={{marginLeft: level * indent}}>
        <CollapsibleValue node={node} type="Array" length={node.children.length} onToggleCollapse={handleToggleCollapse}>
          {'['}
        </CollapsibleValue>
      </div>
    );
    node.children.forEach((item, idx) => {
      const isLastChild = idx === node.children.length - 1;
      if (["string","number","boolean","null"].includes(item.type)) {
        let valueNode;
        if (item.type === 'string') valueNode = <ColoredSpan color="#22a34f">{processEscapeChars(item.raw, preserveEscape)}</ColoredSpan>;
        else if (item.type === 'number') valueNode = <ColoredSpan color="#1a73e8">{item.raw}</ColoredSpan>;
        else if (item.type === 'boolean') valueNode = <ColoredSpan color="#986801">{item.raw}</ColoredSpan>;
        else if (item.type === 'null') valueNode = <ColoredSpan color="#986801">null</ColoredSpan>;
        lines.push(
          <div key={prefix + 'arr' + idx} style={{marginLeft: (level + 1) * indent}}>
            {valueNode}{!isLastChild ? ',' : ''}
          </div>
        );
      } else {
        const valueLines = [];
        renderRawAstToLines(item, level + 1, valueLines, prefix + 'arr' + idx + '-', handleToggleCollapse, isLastChild, preserveEscape);
        lines.push(...valueLines);
      }
    });
    lines.push(<div key={prefix + 'arr-close'} style={{marginLeft: level * indent}}>{']'}{!isLast ? ',' : ''}</div>);
    return lines;
  }
  // Primitive fallback
  if (node.type === 'string') {
    lines.push(<div key={prefix + 'str'} style={{marginLeft: level * indent}}><ColoredSpan color="#22a34f">{processEscapeChars(node.raw, preserveEscape)}</ColoredSpan></div>);
    return lines;
  }
  if (node.type === 'number') {
    lines.push(<div key={prefix + 'num'} style={{marginLeft: level * indent}}><ColoredSpan color="#1a73e8">{node.raw}</ColoredSpan></div>);
    return lines;
  }
  if (node.type === 'boolean') {
    lines.push(<div key={prefix + 'bool'} style={{marginLeft: level * indent}}><ColoredSpan color="#986801">{node.raw}</ColoredSpan></div>);
    return lines;
  }
  if (node.type === 'null') {
    lines.push(<div key={prefix + 'null'} style={{marginLeft: level * indent}}><ColoredSpan color="#986801">null</ColoredSpan></div>);
    return lines;
  }
  lines.push(<div key={prefix + 'other'} style={{marginLeft: level * indent}}>{node.raw}</div>);
  return lines;
}
// ========== One div per line — recursive render END =============

const JsonFormatter = () => {
  // All hooks must be at the top level
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const { t } = useTranslation();
  const theme = useTheme();
  const [input, setInput] = useState('');
  const [copySuccess, setCopySuccess] = useState('');
  const [hoveredButton, setHoveredButton] = useState(null);
  const [showLineNumbers, setShowLineNumbers] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = getCookie('jsonSerializer_showLineNumbers');
    return saved ? JSON.parse(saved) : false;
  });
  const [preserveEscape, setPreserveEscape] = useState(() => {
    if (typeof window === 'undefined') return true;
    const saved = getCookie('jsonSerializer_preserveEscape');
    return saved ? JSON.parse(saved) : true;
  });
  const [isCompressed, setIsCompressed] = useState(false);
  const [rawAst, setRawAst] = useState(null);
  const [collapseStateVersion, setCollapseStateVersion] = useState(0);
  const [parseError, setParseError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = getCookie('jsonSerializer_isFullscreen');
    return saved ? JSON.parse(saved) : false;
  });
  const textAreaRef = useRef(null);
  const [downloadTip, setDownloadTip] = useState('');

  useEffect(() => {
    if (mounted && textAreaRef.current) {
      setTimeout(() => {
        if (textAreaRef.current) {
          textAreaRef.current.focus();
        }
      }, 0);
    }
  }, [mounted]);

  useEffect(() => {
    setCookie('jsonSerializer_isFullscreen', JSON.stringify(isFullscreen));
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isFullscreen]);

  useEffect(() => {
    setCookie('jsonSerializer_showLineNumbers', JSON.stringify(showLineNumbers));
  }, [showLineNumbers]);

  useEffect(() => {
    setCookie('jsonSerializer_preserveEscape', JSON.stringify(preserveEscape));
  }, [preserveEscape]);

  // Re-render when preserveEscape changes
  useEffect(() => {
    setCollapseStateVersion(prev => prev + 1);
  }, [preserveEscape]);

  if (!mounted) return null;

  const scrollBg = theme.palette.mode === 'dark' ? '#23272e' : '#e5e7eb';
  const scrollThumb = theme.palette.mode === 'dark' ? '#444950' : '#bdbdbd';

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInput(value);
    setIsCompressed(false);
    if (value.trim() === '') {
      setRawAst(null);
      setParseError(null);
      return;
    }
    try {
      const ast = parseJsonWithRaw(value);
      setRawAst(ast);
      setParseError(null); // Parse succeeded; clear error
    } catch (error) {
      setRawAst(null);
      setParseError({ message: error.message, position: error.position }); 
    }
  };

  const handleToggleCollapse = () => {
    setCollapseStateVersion(prev => prev + 1);
  };

  const handleCopy = () => {
    if (rawAst) {
      try {
        let textToCopy;
        if (isCompressed) {
          // Copy as single line in compressed mode
          const buildCompressedString = (n) => {
            if (!n) return '';
            if (n.type === 'object') {
              if (n.children.length === 0) return '{}';
              const content = n.children.map(pair => {
                const keyString = buildCompressedString(pair.key);
                const valueString = buildCompressedString(pair.value);
                return `${keyString}:${valueString}`;
              }).join(',');
              return `{${content}}`;
            }
            if (n.type === 'array') {
              if (n.children.length === 0) return '[]';
              const content = n.children.map(item => buildCompressedString(item)).join(',');
              return `[${content}]`;
            }
            return n.raw;
          };
          textToCopy = buildCompressedString(rawAst);
        } else {
          textToCopy = buildFormattedStringWithoutCollapse(rawAst, 0);
        }
        // Prefer Clipboard API
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(textToCopy).then(() => {
            setCopySuccess(t('json.copySuccess'));
            setTimeout(() => setCopySuccess(''), 2000);
          }).catch(err => {
            fallbackCopyTextToClipboard(textToCopy);
          });
        } else {
          fallbackCopyTextToClipboard(textToCopy);
        }
      } catch (error) {
        console.error('生成复制文本失败:', error);
        setCopySuccess(t('json.copyGenFail'));
        setTimeout(() => setCopySuccess(''), 2000);
      }
    } else if (input.trim() !== '') {
      // Prefer Clipboard API
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(input).then(() => {
          setCopySuccess(t('json.copyRaw'));
          setTimeout(() => setCopySuccess(''), 3000);
        }).catch(err => {
          fallbackCopyTextToClipboard(input);
        });
      } else {
        fallbackCopyTextToClipboard(input);
      }
    } else {
      setCopySuccess(t('json.copyEmpty'));
      setTimeout(() => setCopySuccess(''), 2000);
    }
  };

  // Fallback: execCommand for older/mobile browsers
  function fallbackCopyTextToClipboard(text) {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.top = '-1000px';
      textArea.style.left = '-1000px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopySuccess(successful ? t('json.copySuccess') : t('json.copyFail'));
      setTimeout(() => setCopySuccess(''), 2000);
    } catch (err) {
      setCopySuccess(t('json.copyFail'));
      setTimeout(() => setCopySuccess(''), 2000);
    }
  }

  const handleSave = () => {
    if (rawAst) {
      try {
        let textToSave;
        if (isCompressed) {
          // Export as single line in compressed mode
          const buildCompressedString = (n) => {
            if (!n) return '';
            if (n.type === 'object') {
              if (n.children.length === 0) return '{}';
              const content = n.children.map(pair => {
                const keyString = buildCompressedString(pair.key);
                const valueString = buildCompressedString(pair.value);
                return `${keyString}:${valueString}`;
              }).join(',');
              return `{${content}}`;
            }
            if (n.type === 'array') {
              if (n.children.length === 0) return '[]';
              const content = n.children.map(item => buildCompressedString(item)).join(',');
              return `[${content}]`;
            }
            return n.raw;
          };
          textToSave = buildCompressedString(rawAst);
        } else {
          textToSave = buildFormattedStringWithoutCollapse(rawAst, 0);
        }
        const blob = new Blob([textToSave], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = isCompressed ? 'compressed.json' : 'formatted.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('生成下载文件内容失败:', error);
        setDownloadTip(t('json.downloadFail'));
        setTimeout(() => setDownloadTip(''), 2000);
      }
    } else {
      setDownloadTip(t('json.inputInvalid'));
      setTimeout(() => setDownloadTip(''), 2000);
    }
  };

  const handleCompress = () => {
    if (rawAst) {
      setIsCompressed(!isCompressed);
    }
  };

  const handleClear = () => {
    setInput('');
    setRawAst(null);
    setParseError(null);
    setIsCompressed(false);
  };

  const toggleLineNumbers = () => {
    setShowLineNumbers(!showLineNumbers);
  };

  // Toggle fullscreen
  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setHoveredButton(null); // Clear hovered button state
  };

  // Recursively render the raw JSON AST
  const renderRawAst = (node, level = 0) => {
    if (!node) return null;

    // Compressed mode: build a single-line string
    if (isCompressed) {
      const buildCompressedString = (n) => {
        if (!n) return '';
        if (n.type === 'object') {
          if (n.children.length === 0) return '{}';
          const content = n.children.map(pair => {
            const keyString = buildCompressedString(pair.key);
            const valueString = buildCompressedString(pair.value);
            return `${keyString}:${valueString}`;
          }).join(',');
          return `{${content}}`;
        }
        if (n.type === 'array') {
          if (n.children.length === 0) return '[]';
          const content = n.children.map(item => buildCompressedString(item)).join(',');
          return `[${content}]`;
        }
        // Return raw string (quotes already included for strings)
        return n.raw;
      };
      return <ColoredSpan color="#22a34f">{buildCompressedString(node)}</ColoredSpan>; // Use a span to keep color
    }

    // Pretty-printed rendering when not compressed
    const indent = '  '.repeat(level);
    if (node.type === 'object') {
      if (node.children.length === 0) return <span>{'{}'}</span>;
      const objectContent = (
        <span style={{ whiteSpace: 'pre' }}>
          {'{\n'}
          {node.children.map((pair, idx) => (
            <React.Fragment key={idx}>
              {indent + '  '}<ColoredSpan color="#881391">{pair.key.raw}</ColoredSpan>:{renderRawAst(pair.value, level + 1)}{idx < node.children.length - 1 ? ',\n' : '\n'}
            </React.Fragment>
          ))}
          {indent + '}'}
        </span>
      );
      return (
        <CollapsibleValue
          value={objectContent}
          level={level}
          type="Object"
          length={node.children.length}
          onToggleCollapse={handleToggleCollapse}
        />
      );
    }
    if (node.type === 'array') {
      if (node.children.length === 0) return <span>{'[]'}</span>;
      const arrayContent = (
        <span style={{ whiteSpace: 'pre' }}>
          {'[\n'}
          {node.children.map((item, idx) => (
            <React.Fragment key={idx}>
              {indent + '  '}{renderRawAst(item, level + 1)}{idx < node.children.length - 1 ? ',\n' : '\n'}
            </React.Fragment>
          ))}
          {indent + ']'}
        </span>
      );
       return (
        <CollapsibleValue
          value={arrayContent}
          level={level}
          type="Array"
          length={node.children.length}
          onToggleCollapse={handleToggleCollapse}
        />
      );
    }
    if (node.type === 'string') {
      return <ColoredSpan color="#22a34f">{processEscapeChars(node.raw, preserveEscape)}</ColoredSpan>;
    }
    if (node.type === 'number') {
      return <ColoredSpan color="#1a73e8">{node.raw}</ColoredSpan>;
    }
    if (node.type === 'boolean') {
      return <ColoredSpan color="#986801">{node.raw}</ColoredSpan>;
    }
    if (node.type === 'null') {
      return <ColoredSpan color="#986801">null</ColoredSpan>;
    }
    return <span>{node.raw}</span>;
  };

  return (
    <ContainerWrapper $isFullscreen={isFullscreen}>
      <Container
        $isFullscreen={isFullscreen}
        $bgColor={theme.palette.mode === 'dark' ? theme.palette.background.default : '#f5f5f5'}
        $scrollBg={scrollBg}
        $scrollThumb={scrollThumb}
      >
        <TextArea
          ref={textAreaRef}
          value={input}
          onChange={handleInputChange}
          placeholder={t('json.inputPlaceholder')}
          $bgColor={theme.palette.background.paper}
          $color={theme.palette.text.primary}
          $borderColor={theme.palette.divider}
          $scrollBg={scrollBg}
          $scrollThumb={scrollThumb}
          $focusBorderColor={theme.palette.mode === 'dark' ? theme.palette.text.primary : '#ddd'}
        />
        <OutputContainer>
          <ButtonGroup $isFullscreen={isFullscreen}>
            <ButtonWrapper>
              <IconButton
                onClick={handleCopy}
                onMouseEnter={() => setHoveredButton('copy')}
                onMouseLeave={() => setHoveredButton(null)}
                $bgColor={theme.palette.background.paper}
                $color={theme.palette.text.primary}
                $borderColor={theme.palette.divider}
                $hoverBgColor={theme.palette.card.hover}
                $hoverColor={theme.palette.text.primary}
              >
                <CopyIcon />
                <Tooltip $show={hoveredButton === 'copy' || copySuccess}>
                  {copySuccess || t('json.copy')}
                </Tooltip>
              </IconButton>
            </ButtonWrapper>
            <ButtonWrapper>
              <IconButton
                onClick={handleSave}
                onMouseEnter={() => setHoveredButton('download')}
                onMouseLeave={() => setHoveredButton(null)}
                $bgColor={theme.palette.background.paper}
                $color={theme.palette.text.primary}
                $borderColor={theme.palette.divider}
                $hoverBgColor={theme.palette.card.hover}
                $hoverColor={theme.palette.text.primary}
              >
                <DownloadIcon />
                <Tooltip $show={hoveredButton === 'download' || !!downloadTip}>
                  {downloadTip || t('json.download')}
                </Tooltip>
              </IconButton>
            </ButtonWrapper>
            <ButtonWrapper>
              <IconButton
                onClick={handleCompress}
                onMouseEnter={() => setHoveredButton('compress')}
                onMouseLeave={() => setHoveredButton(null)}
                $bgColor={theme.palette.background.paper}
                $color={theme.palette.text.primary}
                $borderColor={theme.palette.divider}
                $hoverBgColor={theme.palette.card.hover}
                $hoverColor={theme.palette.text.primary}
              >
                {isCompressed ? <FormatIcon /> : <CompressIcon />}
                <Tooltip $show={hoveredButton === 'compress'}>
                  {isCompressed ? t('json.format') : t('json.compress')}
                </Tooltip>
              </IconButton>
            </ButtonWrapper>
            <ButtonWrapper>
              <IconButton
                onClick={toggleLineNumbers}
                onMouseEnter={() => setHoveredButton('lineNumbers')}
                onMouseLeave={() => setHoveredButton(null)}
                $bgColor={theme.palette.background.paper}
                $color={theme.palette.text.primary}
                $borderColor={theme.palette.divider}
                $hoverBgColor={theme.palette.card.hover}
                $hoverColor={theme.palette.text.primary}
              >
                <LineNumbersIcon />
                <Tooltip $show={hoveredButton === 'lineNumbers'}>
                  {showLineNumbers ? t('json.hideLineNumbers') : t('json.showLineNumbers')}
                </Tooltip>
              </IconButton>
            </ButtonWrapper>
            <ButtonWrapper>
              <IconButton
                onClick={handleClear}
                onMouseEnter={() => setHoveredButton('clear')}
                onMouseLeave={() => setHoveredButton(null)}
                $bgColor={theme.palette.background.paper}
                $color={theme.palette.text.primary}
                $borderColor={theme.palette.divider}
                $hoverBgColor={theme.palette.card.hover}
                $hoverColor={theme.palette.text.primary}
              >
                <ClearIcon />
                <Tooltip $show={hoveredButton === 'clear'}>{t('json.clear')}</Tooltip>
              </IconButton>
            </ButtonWrapper>
            <ButtonWrapper>
              <IconButton
                onClick={handleFullscreen}
                onMouseEnter={() => setHoveredButton('fullscreen')}
                onMouseLeave={() => setHoveredButton(null)}
                $bgColor={theme.palette.background.paper}
                $color={theme.palette.text.primary}
                $borderColor={theme.palette.divider}
                $hoverBgColor={theme.palette.card.hover}
                $hoverColor={theme.palette.text.primary}
              >
                {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
                <Tooltip $show={hoveredButton === 'fullscreen'}>
                  {isFullscreen ? t('json.exitFullscreen') : t('json.fullscreen')}
                </Tooltip>
              </IconButton>
            </ButtonWrapper>
            <CheckboxWrapper
              $bgColor={theme.palette.background.paper}
              $color={theme.palette.text.primary}
              $borderColor={theme.palette.divider}
              $hoverBgColor={theme.palette.card.hover}
              onClick={() => setPreserveEscape(!preserveEscape)}
            >
              <Checkbox
                type="checkbox"
                checked={preserveEscape}
                onChange={() => setPreserveEscape(!preserveEscape)}
                $accentColor={theme.palette.primary.main}
              />
              <CheckboxLabel>{t('json.preserveEscape') || '保留转义'}</CheckboxLabel>
            </CheckboxWrapper>
          </ButtonGroup>
          <JsonOutputWrapper
            $bgColor={theme.palette.background.paper}
            $scrollBg={scrollBg}
            $scrollThumb={scrollThumb}
            $borderColor={theme.palette.divider}
          >
            <div style={{width: '100%'}}>
              {isCompressed ? (
                showLineNumbers ? (
                  <div style={{display: 'flex'}}>
                    <div style={{
                      width: 40,
                      color: '#999',
                      textAlign: 'right',
                      userSelect: 'none',
                      fontFamily: 'Monaco, monospace',
                      fontSize: 14,
                      lineHeight: 1.5,
                      padding: '0 8px 0 0',
                      flexShrink: 0,
                      borderRight: '1px solid #eee',
                      background: 'inherit',
                    }}>1</div>
                    <div style={{flex: 1, fontFamily: 'Monaco, monospace', fontSize: 14, lineHeight: 1.5, padding: '0 8px', wordBreak: 'break-all', fontWeight: 600}}>
                      {rawAst && renderRawAst(rawAst)}
                    </div>
                  </div>
                ) : (
                  <div style={{fontFamily: 'Monaco, monospace', fontSize: 14, lineHeight: 1.5, padding: '0 8px', wordBreak: 'break-all', fontWeight: 600}}>
                    {rawAst && renderRawAst(rawAst)}
                  </div>
                )
              ) : (() => {
                const lines = rawAst ? renderRawAstToLines(rawAst, 0, [], '', handleToggleCollapse, true, preserveEscape) : [];
                return lines.length > 0 ? lines.map((line, idx) => (
                  showLineNumbers ? (
                    <div key={idx} style={{display: 'flex'}}>
                      <div style={{
                        width: 40,
                        color: '#999',
                        textAlign: 'right',
                        userSelect: 'none',
                        fontFamily: 'Monaco, monospace',
                        fontSize: 14,
                        lineHeight: 1.5,
                        padding: '0 8px 0 0',
                        flexShrink: 0,
                        borderRight: '1px solid #eee',
                        background: 'inherit',
                      }}>{idx + 1}</div>
                      <div style={{flex: 1, fontFamily: 'Monaco, monospace', fontSize: 14, lineHeight: 1.5, padding: '0 8px', wordBreak: 'break-all', fontWeight: 600}}>{line}</div>
                    </div>
                  ) : (
                    <div key={idx} style={{fontFamily: 'Monaco, monospace', fontSize: 14, lineHeight: 1.5, padding: '0 8px', wordBreak: 'break-all', fontWeight: 600}}>{line}</div>
                  )
                )) : (
                  parseError ?
                    <ColoredSpan color="#f44336">
                      <div style={{ marginLeft: 16 }}>
                        {`${t('json.parseError')}: ${parseError.message}`}
                      </div>
                      {parseError.position !== undefined && input && (
                        <pre style={{ color: '#f44336', margin: '5px 0', whiteSpace: 'pre-wrap' }}>
                          {input.substring(Math.max(0, parseError.position - 20), parseError.position)}
                          <span style={{ textDecoration: 'underline' }}>{input.substring(parseError.position, parseError.position + 1)}</span>
                          {input.substring(parseError.position + 1)}
                        </pre>
                      )}
                    </ColoredSpan>
                    : input ?
                      <ColoredSpan color="#f44336">{t('json.invalidFormat')}</ColoredSpan>
                      : ''
                );
              })()}
            </div>
          </JsonOutputWrapper>
        </OutputContainer>
      </Container>
    </ContainerWrapper>
  );
};

export default JsonFormatter; 