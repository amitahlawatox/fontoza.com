const LOW_LINE = '\u0332';
const VISIBLE_TEXT = /[\p{L}\p{N}\p{P}\p{S}]/u;
const EMOJI_OR_JOINER = /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200D\u20E3\uFE0F]/u;
const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('en', { granularity: 'grapheme' })
  : null;

export function underlinePlainText(text: string, splitter = segmenter): string {
  if (!splitter) {
    // Only style ASCII in this fallback; don't split unknown character groups.
    return /^[\x00-\x7F]*$/.test(text)
      ? text.replace(/[\x21-\x7E]/g, (char) => char + LOW_LINE)
      : text;
  }

  return Array.from(splitter.segment(text), ({ segment }) =>
    VISIBLE_TEXT.test(segment) && !EMOJI_OR_JOINER.test(segment) && !segment.includes(LOW_LINE)
      ? segment + LOW_LINE
      : segment
  ).join('');
}
