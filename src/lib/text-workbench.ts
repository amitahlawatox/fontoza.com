export type BlankLineMode = 'keep' | 'collapse' | 'remove';
export type MixMode = 'lead' | 'alternate';
export type StyleMap = Readonly<Record<string, string>>;
export type TextSelection = { start: number; end: number };

export function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

export function cleanLineBreaks(text: string, trimEdges: boolean, blankLines: BlankLineMode): string {
  const lines = normalizeLineEndings(text).split('\n').map((line) => trimEdges ? line.trim() : line);
  if (blankLines === 'keep') return lines.join('\n');
  if (blankLines === 'remove') return lines.filter((line) => line.trim() !== '').join('\n');

  const result: string[] = [];
  let pendingBlank = false;
  for (const line of lines) {
    if (!line.trim()) {
      pendingBlank = result.length > 0;
      continue;
    }
    if (pendingBlank) result.push('');
    result.push(line);
    pendingBlank = false;
  }
  return result.join('\n');
}

export function mixLineStyles(text: string, first: StyleMap, second: StyleMap, mode: MixMode): string {
  let contentLine = 0;
  return normalizeLineEndings(text).split('\n').map((line) => {
    if (!line.trim()) return line;
    const index = contentLine++;
    const map = (mode === 'lead' ? index === 0 : index % 2 === 0) ? first : second;
    return Array.from(line, (character) => map[character] ?? character).join('');
  }).join('\n');
}

let graphemeSegmenter: Intl.Segmenter | undefined;

export function styleSelectedText(text: string, selection: TextSelection, map: StyleMap): string {
  const { start, end } = selection;
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= end || end > text.length) return text;
  if (typeof Intl.Segmenter !== 'function') return text;

  // Textareas report UTF-16 offsets. Reject ranges that split a visible character
  // so a partial selection can never style or break an adjacent grapheme.
  const segmenter = graphemeSegmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const segments = segmenter.segment(text);
  if (segments.containing(start)?.index !== start) return text;
  if (end !== text.length && segments.containing(end)?.index !== end) return text;

  const styled = Array.from(segmenter.segment(text.slice(start, end)),
    ({ segment }) => map[segment] ?? segment).join('');
  return text.slice(0, start) + styled + text.slice(end);
}
