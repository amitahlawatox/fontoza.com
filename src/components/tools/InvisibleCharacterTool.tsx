import { useMemo, useState } from 'react';

type InvisibleCharacter = {
  name: string;
  value: string;
  code: string;
  description: string;
  caution: string;
};

const CHARACTERS: InvisibleCharacter[] = [
  {
    name: 'Zero Width Space',
    value: '\u200B',
    code: 'U+200B',
    description: 'An invisible break opportunity. Some apps remove it when text is saved.',
    caution: 'Not a visible blank and not reliable for usernames.',
  },
  {
    name: 'Zero Width Non-Joiner',
    value: '\u200C',
    code: 'U+200C',
    description: 'Prevents certain letters from joining in scripts where shaping matters.',
    caution: 'Use only when the language or application requires it.',
  },
  {
    name: 'Zero Width Joiner',
    value: '\u200D',
    code: 'U+200D',
    description: 'Joins characters in some scripts and helps form certain emoji sequences.',
    caution: 'Removing it can change how a word or emoji appears.',
  },
  {
    name: 'Word Joiner',
    value: '\u2060',
    code: 'U+2060',
    description: 'Discourages a line break without adding visible width.',
    caution: 'Support and filtering vary between editors.',
  },
  {
    name: 'Non-Breaking Space',
    value: '\u00A0',
    code: 'U+00A0',
    description: 'A visible-width space that keeps the surrounding words together.',
    caution: 'It is not zero-width and may look identical to a normal space.',
  },
  {
    name: 'Braille Pattern Blank',
    value: '\u2800',
    code: 'U+2800',
    description: 'A Braille character with no raised dots; it still occupies width.',
    caution: 'Screen readers may announce it as a Braille character, so avoid it in prose.',
  },
];

export default function InvisibleCharacterTool() {
  const [copied, setCopied] = useState<string | null>(null);
  const [testText, setTestText] = useState('');

  const inspection = useMemo(() => {
    const counts = CHARACTERS.map((character) => ({
      ...character,
      count: testText.split(character.value).length - 1,
    })).filter((character) => character.count > 0);
    const total = counts.reduce((sum, character) => sum + character.count, 0);
    return { counts, total };
  }, [testText]);

  async function copyCharacter(character: InvisibleCharacter) {
    await navigator.clipboard.writeText(character.value);
    setCopied(character.code);
    window.setTimeout(() => setCopied(null), 1800);
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {CHARACTERS.map((character) => (
          <article
            key={character.code}
            className="flex flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-[var(--color-text)]">{character.name}</h2>
                <p className="mt-1 font-mono text-xs text-indigo-600 dark:text-indigo-300">{character.code}</p>
              </div>
              <span
                className="flex h-10 min-w-16 items-center justify-center rounded-lg border border-dashed border-indigo-400/70 bg-indigo-500/5 text-xs text-[var(--color-text-muted)]"
                aria-label={`${character.name} preview area`}
              >
                {character.code === 'U+00A0' || character.code === 'U+2800' ? 'width' : 'zero width'}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">{character.description}</p>
            <p className="mt-2 text-xs leading-relaxed text-amber-700 dark:text-amber-300">{character.caution}</p>
            <button
              type="button"
              data-copy-btn
              onClick={() => copyCharacter(character)}
              className="mt-4 min-h-12 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
              aria-label={`Copy ${character.name} ${character.code}`}
            >
              {copied === character.code ? 'Copied invisible character' : `Copy ${character.code}`}
            </button>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6" aria-labelledby="inspector-heading">
        <h2 id="inspector-heading" className="text-xl font-bold text-[var(--color-text)]">Invisible character inspector</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
          Paste text to count the six characters listed above. The inspector does not identify every control character in Unicode.
        </p>
        <label htmlFor="invisible-test-input" className="mt-4 block text-sm font-semibold text-[var(--color-text)]">
          Text to inspect
        </label>
        <textarea
          id="invisible-test-input"
          value={testText}
          onChange={(event) => setTestText(event.target.value)}
          rows={5}
          spellCheck={false}
          placeholder="Paste text here, or copy one of the characters above and place it between two letters."
          className="mt-2 w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
        />
        <div className="mt-4 rounded-xl bg-[var(--color-bg)] p-4" aria-live="polite">
          <p className="font-semibold text-[var(--color-text)]">
            {inspection.total === 0
              ? 'No listed invisible characters detected.'
              : `${inspection.total} listed invisible character${inspection.total === 1 ? '' : 's'} detected.`}
          </p>
          {inspection.counts.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-[var(--color-text-muted)]">
              {inspection.counts.map((character) => (
                <li key={character.code}>
                  {character.name} ({character.code}): {character.count}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
        Copying and inspection happen locally in your browser. Fontoza does not upload text entered into this tool.
      </p>
    </div>
  );
}
