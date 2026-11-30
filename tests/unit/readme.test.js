import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('README shows the logo, the screenshot and both install paths', () => {
  const readme = read('README.md');
  assert.match(readme, /<img src="data\/icons\/jasgc-logo\.svg"/);
  assert.match(readme, /\]\(assets\/topbar\.png\)/);
  assert.match(readme, /gnome-extensions install --force jasgc-\*\.shell-extension\.zip/);
  assert.match(readme, /make install/);
});

test('logo is an SVG', () => {
  assert.match(read('data/icons/jasgc-logo.svg'), /^<svg [^>]*viewBox="0 0 240 82"/);
});

test('README lists every multi-zone country that gets a city code', () => {
  const readme = read('README.md');
  for (const code of ['US', 'CA', 'MX', 'BR', 'RU', 'AU', 'ID', 'KZ', 'MN', 'CD', 'CL'])
    assert.match(readme, new RegExp(`\\b${code}\\b`), `README mentions ${code}`);
});

test('README describes every setting', () => {
  const readme = read('README.md');
  for (const key of ['zone-1', 'zone-2', 'label-1', 'label-2']) assert.ok(readme.includes(key), `README mentions ${key}`);
});

test('docs follow the writing rules', () => {
  for (const path of ['README.md', 'CHANGELOG.md', 'CONTRIBUTING.md', 'SECURITY.md']) {
    // The project name itself contains "just"; the rule is about prose around it.
    const text = read(path).replaceAll(/just another simple gnome clock/gi, '');
    assert.doesNotMatch(text, /[—–]/, `${path} has no em-dash or en-dash`);
    assert.doesNotMatch(text, /^---+$/m, `${path} has no horizontal rule`);
    assert.doesNotMatch(
      text,
      /\b(simply|just|please|obviously|in order to|allows you to)\b/i,
      `${path} avoids the banned words`
    );
  }
});
