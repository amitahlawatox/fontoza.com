import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanLineBreaks, mixLineStyles, normalizeLineEndings, styleSelectedText } from '../src/lib/text-workbench.ts';
import { applyStyle } from '../src/components/tool/utils/transform.ts';
import { BOLD_MAP } from '../src/lib/unicode/maps/bold.ts';
import { BOLD_GOTHIC_MAP } from '../src/lib/unicode/maps/bold-gothic.ts';
import { MIRRORED_MAP } from '../src/lib/unicode/maps/mirrored.ts';
import { SQUARED_MAP } from '../src/lib/unicode/maps/squared.ts';
import { SUBSCRIPT_MAP, toSubscriptDigits } from '../src/lib/unicode/maps/subscript.ts';
import { mirrorText } from '../src/lib/unicode/mirror-text.ts';
import { toPlainText } from '../src/lib/unicode/plain-text.ts';
import { underlinePlainText } from '../src/lib/unicode/plain-underline.ts';
import { transform } from '../src/lib/unicode/transform.ts';

const noCleaning = { removeMarks: false, removeSymbols: false, normalizeWhitespace: false };

test('the font page examples agree with the interactive converters', () => {
  for (const [input, map, expected] of [
    ['Open 24/7!', BOLD_MAP, '𝐎𝐩𝐞𝐧 𝟐𝟒/𝟕!'],
    ['Café', BOLD_MAP, '𝐂𝐚𝐟é'],
    ['Mod 7', SQUARED_MAP, '🄼🄾🄳 7'],
    ['Aa 7!', BOLD_GOTHIC_MAP, '𝕬𝖆 7!'],
    ['H2O', SUBSCRIPT_MAP, 'H₂O'],
    ['Xn', SUBSCRIPT_MAP, 'Xₙ'],
    ['Ca(OH)2', SUBSCRIPT_MAP, 'Cₐ(OH)₂'],
    ['0123456789', SUBSCRIPT_MAP, '₀₁₂₃₄₅₆₇₈₉'],
  ]) {
    assert.equal(transform(input, map), expected);
    assert.equal(applyStyle(input, map), expected);
  }
});

test('subscript digits-only mode preserves letters, line breaks, and keycap emoji', () => {
  assert.equal(toSubscriptDigits('Ca(OH)2\nNa2SO4 and H₂O'), 'Ca(OH)₂\nNa₂SO₄ and H₂O');
  assert.equal(toSubscriptDigits('0123456789'), '₀₁₂₃₄₅₆₇₈₉');
  assert.equal(toSubscriptDigits('1\uFE0F\u20E3 2\u20E3 3'), '1\uFE0F\u20E3 2\u20E3 ₃');
});

test('plain underline styles text, digits and punctuation without touching whitespace', () => {
  assert.equal(underlinePlainText('Note 2!\t\r\nA B'), 'N̲o̲t̲e̲ 2̲!̲\t\r\nA̲ B̲');
  assert.equal(underlinePlainText('About Me'), 'A̲b̲o̲u̲t̲ M̲e̲');
  assert.equal(underlinePlainText('A̲ B'), 'A̲ B̲');
});

test('plain underline keeps accents together and does not split emoji', () => {
  assert.equal(underlinePlainText('Cafe\u0301'), 'C̲a̲f̲e\u0301\u0332');
  assert.equal(underlinePlainText('Studio 👩‍💻'), 'S̲t̲u̲d̲i̲o̲ 👩‍💻');
  for (const emoji of ['👩‍💻', '🇬🇧', '3️⃣', '👍🏽', '✏️']) {
    assert.equal(underlinePlainText(`A ${emoji} B`), `A̲ ${emoji} B̲`);
  }
});

test('plain underline fallback handles ASCII without damaging other input', () => {
  assert.equal(underlinePlainText('A 7\nB', null), 'A̲ 7̲\nB̲');
  assert.equal(underlinePlainText('A 👩‍💻', null), 'A 👩‍💻');
});

test('mirror effect reverses order and substitutes lookalikes', () => {
  assert.equal(mirrorText('be3', MIRRORED_MAP), 'Ɛɘd');
  assert.equal(mirrorText('[ab]', MIRRORED_MAP), '[dɒ]');
  assert.equal(mirrorText('7 !', MIRRORED_MAP), '! 7');
});

test('mirror effect preserves all line breaks and line order', () => {
  assert.equal(mirrorText('be3\r\n\n[ab]\r7 !\u2028be3\u2029', MIRRORED_MAP),
    'Ɛɘd\r\n\n[dɒ]\r! 7\u2028Ɛɘd\u2029');
});

test('mirror effect moves accents, joined emoji, flags and keycaps as intact groups', () => {
  for (const group of ['e\u0301', '👩‍💻', '🇬🇧', '3\uFE0F\u20E3', '👍🏽']) {
    assert.equal(mirrorText(`b${group}3`, MIRRORED_MAP), `Ɛ${group}d`);
  }
});

test('mirror fallback handles ASCII and preserves non-ASCII lines without a segmenter', () => {
  assert.equal(mirrorText('be3\r\nb👩‍💻3\n[ab]\n', MIRRORED_MAP, null),
    'Ɛɘd\r\nb👩‍💻3\n[dɒ]\n');
});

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

test('styles the selected occurrence only and preserves all surrounding text', () => {
  const text = 'Go now, or go now!\r\n\tSend 2 updates.';
  const start = text.lastIndexOf('go now');
  assert.equal(styleSelectedText(text, { start, end: start + 'go now'.length }, BOLD_MAP),
    'Go now, or 𝐠𝐨 𝐧𝐨𝐰!\r\n\tSend 2 updates.');
});

test('supports selections across line breaks and preserves emoji and accents within them', () => {
  const text = '🌱 A2 café e\u0301 👩\u200d💻\nZ!';
  assert.equal(styleSelectedText(text, { start: text.indexOf('A'), end: text.length }, BOLD_MAP),
    '🌱 𝐀𝟐 𝐜𝐚𝐟é e\u0301 👩\u200d💻\n𝐙!');
});

test('does not transform selections that split an emoji, combining mark or ZWJ sequence', () => {
  for (const sequence of ['🌱', 'e\u0301', '👩\u200d💻']) {
    const text = `A${sequence}B`;
    for (let index = 2; index < 1 + sequence.length; index += 1) {
      assert.equal(styleSelectedText(text, { start: 0, end: index }, BOLD_MAP), text);
      assert.equal(styleSelectedText(text, { start: index, end: text.length }, BOLD_MAP), text);
    }
  }
});

test('leaves text unchanged for collapsed and invalid selection offsets', () => {
  for (const [start, end] of [[0, 0], [2, 1], [-1, 3], [0, 4], [0.5, 2], [0, NaN]]) {
    assert.equal(styleSelectedText('ABC', { start, end }, BOLD_MAP), 'ABC');
  }
});

test('plain text conversion preserves ordinary digits, letters, and punctuation', () => {
  const printableAscii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
  assert.equal(toPlainText(printableAscii, noCleaning), printableAscii);
  const defaults = { ...noCleaning, removeMarks: true, normalizeWhitespace: true };
  assert.equal(toPlainText('0123456789', defaults), '0123456789');
  assert.equal(toPlainText('Fox Quiz 26', defaults), 'Fox Quiz 26');
  assert.equal(toPlainText('b/d/p/q (x) [Q], 6 vs. 9!', defaults), 'b/d/p/q (x) [Q], 6 vs. 9!');
});

test('plain text conversion only removes real accents when asked', () => {
  const letters = 'ǫ o\u0328 żółć';
  assert.equal(toPlainText(letters, noCleaning), letters);
  assert.equal(toPlainText(letters, { ...noCleaning, removeMarks: true }), 'o o zołc');
});

test('plain text conversion does not reinterpret mirrored and rotated letters', () => {
  const letters = 'ɐƖǝɒᴉ';
  assert.equal(toPlainText(letters, noCleaning), letters);
});

test('plain text conversion unwraps mathematical letters and digits before cleaning marks', () => {
  const styled = BOLD_MAP.F + '\u0332' + BOLD_MAP['6'] + '\u0336' + BOLD_MAP['9'];
  assert.equal(toPlainText(styled, noCleaning), 'F\u03326\u03369');
  assert.equal(toPlainText(styled, { ...noCleaning, removeMarks: true }), 'F69');
});

test('plain text conversion supports enclosed, fullwidth, raised, lowered, and small capital forms', () => {
  assert.equal(toPlainText('Ⓐｚᵗₓ🅟🅰⒝⑦ ɢꞯ', noCleaning), 'AztxPAB7 GQ');
});

test('plain text conversion preserves symbols and spacing until asked to tidy them', () => {
  const styled = '\u00a0 𝑨\u0332\u2009\u2009B★  \n \n\n\n🎨 C \u3000';
  assert.equal(toPlainText(styled, noCleaning), '\u00a0 A\u0332\u2009\u2009B★  \n \n\n\n🎨 C \u3000');
  assert.equal(toPlainText(styled, { removeMarks: true, removeSymbols: true, normalizeWhitespace: true }),
    'A B\n\nC');
});
