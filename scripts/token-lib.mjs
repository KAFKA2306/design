import fs from 'node:fs';

export const TOKEN_PATH = new URL('../tokens/foundation.tokens.json', import.meta.url);
export const OUTPUT_PATH = new URL('../styles/tokens.css', import.meta.url);

export function readTokens() {
  return JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
}

export function flattenTokens(root) {
  const out = new Map();
  function walk(node, path = [], inheritedType = undefined) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return;
    const type = node.$type ?? inheritedType;
    if (Object.hasOwn(node, '$value')) {
      out.set(path.join('.'), { ...node, $type: type });
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      walk(value, [...path, key], type);
    }
  }
  walk(root);
  return out;
}

function aliasTarget(value) {
  return typeof value === 'string' && /^\{[^{}]+\}$/.test(value) ? value.slice(1, -1) : undefined;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const valueTypes = new Map(Object.entries({
  color: {
    validate(value, name) {
      assert(value && value.colorSpace === 'srgb', `${name}: colorSpace must be srgb`);
      assert(Array.isArray(value.components) && value.components.length === 3, `${name}: sRGB requires 3 components`);
      value.components.forEach((part) => assert(typeof part === 'number' && part >= 0 && part <= 1, `${name}: invalid sRGB component`));
      assert(/^#[0-9A-Fa-f]{6}$/.test(value.hex ?? ''), `${name}: 6-digit hex fallback required`);
    },
    css: (value) => value.hex.toUpperCase(),
  },
  dimension: {
    validate: (value, name) => assert(value && Number.isFinite(value.value) && ['px', 'rem'].includes(value.unit), `${name}: invalid dimension`),
    css: (value) => `${value.value}${value.unit}`,
  },
  number: {
    validate: (value, name) => assert(Number.isFinite(value), `${name}: invalid number`),
    css: String,
  },
  fontFamily: {
    validate(value, name) {
      const faces = Array.isArray(value) ? value : [value];
      assert(faces.length > 0 && faces.every((face) => typeof face === 'string' && face.length > 0), `${name}: invalid fontFamily`);
    },
    css(value) {
      const faces = Array.isArray(value) ? value : [value];
      return faces.map((face) => (/\s/.test(face) ? `"${face}"` : face)).join(', ');
    },
  },
}));

export function validateTokens(root) {
  const tokens = flattenTokens(root);
  assert(tokens.size > 0, 'No design tokens found');
  for (const [name, token] of tokens) {
    assert(token.$type, `${name}: missing $type or inherited $type`);
    const target = aliasTarget(token.$value);
    if (target !== undefined) {
      assert(tokens.has(target), `${name}: alias target does not exist: ${target}`);
      continue;
    }
    const kind = valueTypes.get(token.$type);
    assert(kind, `${name}: unsupported token type: ${token.$type}`);
    kind.validate(token.$value, name);
  }
  return tokens;
}

export function resolveToken(name, tokens, stack = []) {
  assert(tokens.has(name), `Unknown token: ${name}`);
  assert(!stack.includes(name), `Alias cycle: ${[...stack, name].join(' -> ')}`);
  const token = tokens.get(name);
  const target = aliasTarget(token.$value);
  return target === undefined
    ? { type: token.$type, value: token.$value }
    : resolveToken(target, tokens, [...stack, name]);
}

export function cssValue({ type, value }) {
  const kind = valueTypes.get(type);
  assert(kind, `Cannot serialize ${type} to CSS`);
  return kind.css(value);
}

function cssName(name) {
  return `--k-${name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`).replace(/\./g, '-')}`;
}

export function generateCss(root) {
  const tokens = validateTokens(root);
  const groups = { shared: [], light: [], dark: [], paper: [], ramune: [] };
  const themePrefix = /^color\.(light|dark|paper|ramune)\./;
  for (const name of [...tokens.keys()].sort()) {
    const [prefix, theme] = themePrefix.exec(name) ?? ['', 'shared'];
    const tokenName = prefix ? `color.${name.slice(prefix.length)}` : name;
    groups[theme].push(`  ${cssName(tokenName)}: ${cssValue(resolveToken(name, tokens))};`);
  }
  return [
    '/* Generated from tokens/foundation.tokens.json. Do not edit. */',
    ':root {',
    '  color-scheme: light;',
    ...groups.shared,
    ...groups.light,
    '}',
    '',
    ...['dark', 'paper', 'ramune'].flatMap((theme) => [
      `[data-theme="${theme}"] {`,
      `  color-scheme: ${theme === 'dark' ? 'dark' : 'light'};`,
      ...groups[theme],
      '}',
      '',
    ]),
    '@media (prefers-color-scheme: dark) {',
    '  :root:not([data-theme]) {',
    '    color-scheme: dark;',
    ...groups.dark.map((line) => `  ${line}`),
    '  }',
    '}',
    ''
  ].join('\n');
}
