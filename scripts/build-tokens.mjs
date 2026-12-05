import fs from 'node:fs';
import { OUTPUT_PATH, generateCss, readTokens } from './token-lib.mjs';

const css = generateCss(readTokens());
if (process.argv.includes('--check')) {
  const actual = fs.existsSync(OUTPUT_PATH) ? fs.readFileSync(OUTPUT_PATH, 'utf8') : '';
  if (actual !== css) {
    console.error('styles/tokens.css is stale. Run: pnpm tokens:build');
    process.exit(1);
  }
  console.log('tokens: generated output is current');
} else {
  fs.mkdirSync(new URL('../styles/', import.meta.url), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, css, 'utf8');
  console.log('tokens: built styles/tokens.css');
}
