import { useRef, useState } from 'react';
import type { ReactNode, Ref, ReactEventHandler } from 'react';

export const editorField = 'w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-base text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500';
export const editorButton = 'min-h-11 rounded-xl border border-[var(--color-border)] px-4 py-2 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50';

interface Props {
  id: string;
  input: string;
  output: string;
  sample: string;
  onInput: (value: string) => void;
  children: ReactNode;
  controlsBeforeEditor?: boolean;
  inputRef?: Ref<HTMLTextAreaElement>;
  onInputSelect?: ReactEventHandler<HTMLTextAreaElement>;
  inputDescribedBy?: string;
}

export default function TextWorkbench({ id, input, output, sample, onInput, children,
  controlsBeforeEditor, inputRef, onInputSelect, inputDescribedBy }: Props) {
  const resultRef = useRef<HTMLTextAreaElement>(null);
  const [copyFeedback, setCopyFeedback] = useState<{ text: string; message: string } | null>(null);

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(output);
      setCopyFeedback({ text: output, message: 'Copied to clipboard.' });
    } catch {
      resultRef.current?.focus();
      resultRef.current?.select();
      setCopyFeedback({ text: output, message: 'Automatic copy was unavailable. The result is selected for manual copy.' });
    }
  }

  function changeInput(text: string) {
    setCopyFeedback(null);
    onInput(text);
  }

  const controls = <div onChange={() => setCopyFeedback(null)}>{children}</div>;

  return (
    <div className="min-w-0 space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={editorButton} onClick={() => changeInput(sample)}>Load example</button>
        <button type="button" className={editorButton} disabled={!input} onClick={() => changeInput('')}>Clear text</button>
      </div>
      {controlsBeforeEditor && controls}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={`${id}-input`} className="mb-2 block text-sm font-semibold">Your text</label>
          <textarea id={`${id}-input`} ref={inputRef} value={input} onChange={(event) => changeInput(event.target.value)}
            onSelect={onInputSelect} aria-describedby={inputDescribedBy} rows={8}
            maxLength={20000} className={editorField} placeholder="Type or paste your text here" />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${id}-output`} className="mb-2 block text-sm font-semibold">Result preview</label>
          <textarea id={`${id}-output`} ref={resultRef} readOnly value={output} rows={8}
            className={editorField} placeholder="Your result appears here" />
        </div>
      </div>
      {!controlsBeforeEditor && controls}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={copyResult} disabled={!output}
          className="min-h-11 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50">
          Copy result
        </button>
        <p role="status" className="text-sm text-[var(--color-text-muted)]">
          {copyFeedback?.text === output ? copyFeedback.message : ''}
        </p>
      </div>
      <p className="text-sm text-[var(--color-text-muted)]">Your text stays in this browser tab. Copying is optional.</p>
    </div>
  );
}
