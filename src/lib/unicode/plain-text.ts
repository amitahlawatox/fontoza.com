import { STYLES } from '../registry';

type PlainTextOptions = {
  removeMarks: boolean;
  removeSymbols: boolean;
  normalizeWhitespace: boolean;
};

const reverseEntries = (() => {
  const reverse = new Map<string, string>();

  for (const style of STYLES) {
    for (const [plain, styled] of Object.entries(style.map)) {
      if (styled && styled !== plain && !reverse.has(styled)) {
        reverse.set(styled, plain);
      }
    }
  }

  return [...reverse.entries()].sort((a, b) => [...b[0]].length - [...a[0]].length);
})();

function reverseKnownStyles(value: string): string {
  let result = value;

  for (const [styled, plain] of reverseEntries) {
    result = result.split(styled).join(plain);
  }

  return result;
}
/**
 * Convert compatibility Unicode and the style alphabets used by Fontoza back
 * to readable plain text. Characters without a reliable equivalent are kept.
 */
export function toPlainText(value: string, options: PlainTextOptions): string {
  let result = reverseKnownStyles(value).normalize('NFKD');

  if (options.removeMarks) {
    result = result.replace(/\p{M}+/gu, '');
  }

  if (options.removeSymbols) {
    result = result.replace(/\p{S}+/gu, '');
  }

  if (options.normalizeWhitespace) {
    result = result
      .replace(/[\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return result;
}
