import assert from 'node:assert/strict';
import test from 'node:test';
import { flattenTokens, generateCss, readTokens, resolveToken, validateTokens } from '../scripts/token-lib.mjs';

test('visual anchors follow the canonical token values', () => {
  const root = readTokens();
  const tokens = validateTokens(root);
  assert.equal(resolveToken('color.light.canvas', tokens).value.hex, '#F7F5EF');
  assert.equal(resolveToken('color.light.foreground', tokens).value.hex, '#17233F');
  assert.equal(resolveToken('color.light.border', tokens).value.hex, '#D9D6CE');
  assert.equal(resolveToken('color.light.primary', tokens).value.hex, '#2563EB');
  assert.equal(resolveToken('color.light.accent', tokens).value.hex, '#7DD3FC');
  assert.deepEqual(resolveToken('dimension.tableRow', tokens).value, { value: 30, unit: 'px' });
  assert.deepEqual(resolveToken('dimension.radius', tokens).value, { value: 2, unit: 'px' });
  assert.equal(resolveToken('number.shadowOpacity', tokens).value, 0);
});

test('aliases resolve without a second color authority', () => {
  const tokens = flattenTokens(readTokens());
  assert.equal(resolveToken('color.light.focus', tokens).value.hex, '#2563EB');
});

test('generated CSS is deterministic', () => {
  const root = readTokens();
  assert.equal(generateCss(root), generateCss(JSON.parse(JSON.stringify(root))));
});

test('generated CSS follows system dark mode unless a theme is explicit', () => {
  const css = generateCss(readTokens());
  assert.match(css, /@media \(prefers-color-scheme: dark\)/);
  assert.match(css, /:root:not\(\[data-theme\]\)/);
  assert.match(css, /\[data-theme="dark"\]/);
  assert.match(css, /color-scheme: light;/);
  assert.match(css, /color-scheme: dark;/);
});

test('invalid aliases fail loudly', () => {
  const root = readTokens();
  root.color.light.focus.$value = '{color.light.doesNotExist}';
  assert.throws(() => validateTokens(root), /alias target does not exist/);
});

test('malformed colors fail loudly', () => {
  const root = readTokens();
  root.color.light.canvas.$value.components = [2, 0, 0];
  assert.throws(() => validateTokens(root), /invalid sRGB component/);
});

test('paper theme is explicit, neutral and contains no blue-dominant navy colors', () => {
  const tokens = validateTokens(readTokens());
  const css = generateCss(readTokens());
  const paper = [...tokens.keys()].filter((name) => name.startsWith('color.paper.'));
  assert.equal(paper.length, 11);
  assert.match(css, /\[data-theme="paper"\] \{[\s\S]*?--k-color-foreground: #252321;/);
  for (const name of paper) {
    const { value } = resolveToken(name, tokens);
    const [red, green, blue] = value.components;
    assert.ok(blue <= Math.max(red, green), `${name} must not be blue-dominant`);
  }
});

test('ramune theme carries the owner color and keeps text readable on it', () => {
  const tokens = validateTokens(readTokens());
  const hex = (name) => resolveToken(`color.ramune.${name}`, tokens).value;
  const luminance = ({ components }) => components
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const [high, low] = [luminance(hex(a)), luminance(hex(b))].sort((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
  };
  assert.equal(hex('primary').hex, '#A8DDF4');
  assert.ok(contrast('foreground', 'primary') >= 4.5);
  assert.ok(contrast('mutedForeground', 'canvas') >= 4.5);
  assert.ok(contrast('focus', 'surface') >= 3);
});
