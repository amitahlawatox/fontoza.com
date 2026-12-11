import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanLineBreaks, mixLineStyles, normalizeLineEndings } from '../src/lib/text-workbench.ts';
import { applyStyle } from '../src/components/tool/utils/transform.ts';

test('Zalgo intensities add only combining marks and preserve whitespace', () => {
  const original = 'Signal lost!\tGlitch 24\nAgain';
  const outputs = ['zalgoLight', 'zalgoMedium', 'zalgoHeavy'].map((intensity) => applyStyle(original, {}, intensity));
  for (const value of outputs) assert.equal(value.replace(/\p{Mark}/gu, ''), original);
  assert.ok(outputs[0].length < outputs[1].length && outputs[1].length < outputs[2].length);
});

test('normalises Windows, older Mac and Unix line endings', () => {
  assert.equal(normalizeLineEndings('One\r\nTwo\rThree\nFour'), 'One\nTwo\nThree\nFour');
});

test('collapses extra blank lines without touching spaces between words or emoji', () => {
  assert.equal(cleanLineBreaks('\n  One  two 🙂  \r\n\r\n \r\n\tThree\n\n', true, 'collapse'), 'One  two 🙂\n\nThree');
});

test('supports keeping indentation and every blank line', () => {
  assert.equal(cleanLineBreaks('  One\n  \n\n\tTwo\n', false, 'keep'), '  One\n  \n\n\tTwo\n');
});

test('removes blank lines without merging nonempty lines', () => {
  assert.equal(cleanLineBreaks(' One \n   \n   Two\n', false, 'remove'), ' One \n   Two');
  assert.equal(cleanLineBreaks(' \r\n\t\n', true, 'collapse'), '');
  assert.equal(cleanLineBreaks('', true, 'remove'), '');
});

test('styles the first nonblank line and preserves punctuation, accents and emoji', () => {
  const first = { A: '𝐀', a: '𝐚' };
  assert.equal(mixLineStyles('\nA café! 🎨\nAa', first, {}, 'lead'), '\n𝐀 c𝐚fé! 🎨\nAa');
});

test('alternates over text lines and preserves whitespace-only lines', () => {
  const a = { x: '𝐱' };
  const b = { x: '𝑥' };
  assert.equal(mixLineStyles('x\r\n\t\r\nx\nx', a, b, 'alternate'), '𝐱\n\t\n𝑥\n𝐱');
  assert.equal(mixLineStyles('', a, b, 'lead'), '');
});
