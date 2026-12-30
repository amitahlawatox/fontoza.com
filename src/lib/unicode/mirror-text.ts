import type { CharMap } from './transform';

const graphemeSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

/** Approximate a horizontal reflection without reordering lines or breaking up emoji clusters. */
export function mirrorText(
  text: string,
  map: CharMap,
  segmenter: Pick<Intl.Segmenter, 'segment'> | null = graphemeSegmenter,
): string {
  return text.split(/(\r\n|[\r\n\u2028\u2029])/).map((line, index) => {
    if (index % 2 === 1 || !line) return line;
    if (!segmenter && /[^\x20-\x7e\t]/.test(line)) return line;

    const groups = segmenter ? Array.from(segmenter.segment(line), ({ segment }) => segment) : [...line];
    return groups.reverse().map((group) => map[group] ?? group).join('');
  }).join('');
}
