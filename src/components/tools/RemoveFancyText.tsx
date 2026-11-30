import { useMemo, useState } from 'react';
import { toPlainText } from '../../lib/unicode/plain-text';

const SAMPLE = '????????? ??????????? ????????????????????????? ??????????????????????? H?????????';

export default function RemoveFancyText() {
  const [input, setInput] = useState('');
  const [removeMarks, setRemoveMarks] = useState(true);
  const [removeSymbols, setRemoveSymbols] = useState(false);
  const [normalizeWhitespace, setNormalizeWhitespace] = useState(true);
  const [copied, setCopied] = useState(false);

  const output = useMemo(
    () => toPlainText(input, { removeMarks, removeSymbols, normalizeWhitespace }),
    [input, removeMarks, removeSymbols, normalizeWhitespace],
  );

  async function copyOutput() {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="fancy-text-input" className="text-sm font-semibold text-[var(--color-text)]">
              Fancy or styled text
            </label>
            <button
              type="button"
              onClick={() => setInput(SAMPLE)}
              className="min-h-11 rounded-lg px-3 text-sm font-semibold text-indigo-600 hover:bg-indigo-500/10 dark:text-indigo-300"
            >
              Try an example
            </button>
          </div>
          <textarea
            id="fancy-text-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={9}
            spellCheck={false}
            placeholder="Paste fancy Unicode, underlined, struck-through, or accented text here."
            className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-base leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="plain-text-output" className="text-sm font-semibold text-[var(--color-text)]">
              Plain-text result
            </label>
            <span className="text-xs tabular-nums text-[var(--color-text-muted)]" aria-live="polite">
              {output.length} characters
            </span>
          </div>
          <textarea
            id="plain-text-output"
            value={output}
            readOnly
            rows={9}
            placeholder="Your cleaned text will appear here."
            className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-base leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
          />
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-[var(--color-text)]">Cleaning options</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <Option
            checked={removeMarks}
            onChange={setRemoveMarks}
            label="Remove combining marks"
            help="Clears underline, strike and stacked accent marks."
          />
          <Option
            checked={removeSymbols}
            onChange={setRemoveSymbols}
            label="Remove symbols and emoji"
            help="Use only when decorative symbols are unwanted."
          />
          <Option
            checked={normalizeWhitespace}
            onChange={setNormalizeWhitespace}
            label="Tidy spacing"
            help="Converts unusual spaces and removes repeated gaps."
          />
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          data-copy-btn
          onClick={copyOutput}
          disabled={!output}
          className="min-h-12 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copied ? 'Copied plain text' : 'Copy plain text'}
        </button>
        <button
          type="button"
          onClick={() => setInput('')}
          disabled={!input}
          className="min-h-12 rounded-xl border border-[var(--color-border)] px-6 py-3 text-sm font-semibold text-[var(--color-text-muted)] transition-colors hover:border-red-400 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear
        </button>
      </div>

      <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
        Processing happens in this browser tab. Fontoza does not upload the text you enter into this tool.
      </p>
    </div>
  );
}
function Option({
  checked,
  onChange,
  label,
  help,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  help: string;
}) {
  return (
    <label className="flex min-h-24 cursor-pointer gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 accent-indigo-600"
      />
      <span>
        <span className="block text-sm font-semibold text-[var(--color-text)]">{label}</span>
        <span className="mt-1 block text-xs leading-relaxed text-[var(--color-text-muted)]">{help}</span>
      </span>
    </label>
  );
}
