import { useCallback, useEffect, useRef, useState } from 'react';
import { mixLineStyles, styleSelectedText } from '../../lib/text-workbench';
import type { MixMode, StyleMap, TextSelection } from '../../lib/text-workbench';
import { BOLD_MAP } from '../../lib/unicode/maps/bold';
import { CURSIVE_MAP } from '../../lib/unicode/maps/cursive';
import { GOTHIC_MAP } from '../../lib/unicode/maps/gothic';
import { ITALIC_MAP } from '../../lib/unicode/maps/italic';
import { MONOSPACE_MAP } from '../../lib/unicode/maps/monospace';
import { SANS_BOLD_MAP } from '../../lib/unicode/maps/sans-bold';
import TextWorkbench, { editorButton, editorField } from './TextWorkbench';

const styles = {
  Plain: {},
  Bold: BOLD_MAP,
  'Sans bold': SANS_BOLD_MAP,
  Italic: ITALIC_MAP,
  Cursive: CURSIVE_MAP,
  Gothic: GOTHIC_MAP,
  Monospace: MONOSPACE_MAP,
} satisfies Record<string, StyleMap>;
type Style = keyof typeof styles;
type MixerMode = MixMode | 'selection';

export default function FontMixer() {
  const [input, setInput] = useState('');
  const [first, setFirst] = useState<Style>('Bold');
  const [second, setSecond] = useState<Style>('Plain');
  const [mode, setMode] = useState<MixerMode>('lead');
  const [selectedStyle, setSelectedStyle] = useState<Style>('Bold');
  const [selection, setSelection] = useState<TextSelection | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const captureSelection = useCallback((field: HTMLTextAreaElement) => {
    if (mode !== 'selection' || document.activeElement !== field || field.value !== input) return;
    const start = field.selectionStart;
    const end = field.selectionEnd;
    setSelection((previous) => {
      if (start === end) return null;
      if (previous?.start === start && previous.end === end) return previous;
      return { start, end };
    });
  }, [input, mode]);

  // The native event adds support for mobile selection handles; React's
  // onSelect also captures keyboard and mouse changes.
  useEffect(() => {
    const field = inputRef.current;
    if (!field || mode !== 'selection') return;
    const onSelectionChange = () => captureSelection(field);
    field.addEventListener('selectionchange', onSelectionChange);
    return () => field.removeEventListener('selectionchange', onSelectionChange);
  }, [captureSelection, mode]);

  function clearSelection() {
    setSelection(null);
    const field = inputRef.current;
    if (field) field.setSelectionRange(field.selectionEnd, field.selectionEnd);
  }

  function changeMode(nextMode: MixerMode) {
    if (mode === 'selection' || nextMode === 'selection') clearSelection();
    setMode(nextMode);
  }

  function changeInput(text: string) {
    setSelection(null);
    setInput(text);
  }

  const output = mode === 'selection'
    ? selection ? styleSelectedText(input, selection, styles[selectedStyle]) : input
    : mixLineStyles(input, styles[first], styles[second], mode);

  return (
    <TextWorkbench id="font-mixer" input={input} onInput={changeInput} output={output}
      controlsBeforeEditor inputRef={inputRef} onInputSelect={(event) => captureSelection(event.currentTarget)}
      inputDescribedBy={mode === 'selection' ? 'font-mixer-selection-help' : undefined}
      sample={mode === 'selection' ? 'Sketch club meets Friday at 6.\nBring a notebook.'
        : 'Sketch club\nDraw a little every day.\n\nNew prompts on Fridays ✏️'}>
      <fieldset className="grid gap-3 sm:grid-cols-3">
        <legend className="mb-2 text-sm font-bold">Choose how to mix two styles</legend>
        <label htmlFor="font-mixer-mode" className="min-w-0 text-sm font-semibold">
          Apply styles to
          <select id="font-mixer-mode" className={`mt-2 ${editorField}`} value={mode}
            onChange={(event) => changeMode(event.target.value as MixerMode)}>
            <option value="lead">First line, then remaining lines</option>
            <option value="alternate">Alternating lines</option>
            <option value="selection">Selected words</option>
          </select>
        </label>
        {mode === 'selection' ? (
          <>
            <StyleSelect id="font-mixer-selection-style" label="Selected words style"
              value={selectedStyle} onChange={setSelectedStyle} />
            <div className="sm:self-end">
              <button type="button" className={editorButton} disabled={!selection}
                onClick={() => { clearSelection(); inputRef.current?.focus(); }}>Clear selection</button>
            </div>
          </>
        ) : (
          <>
            <StyleSelect id="font-mixer-first" label={mode === 'lead' ? 'First line style' : 'Odd line style'}
              value={first} onChange={setFirst} />
            <StyleSelect id="font-mixer-second" label={mode === 'lead' ? 'Remaining lines style' : 'Even line style'}
              value={second} onChange={setSecond} />
          </>
        )}
      </fieldset>
      {mode === 'selection' && (
        <>
          <p id="font-mixer-selection-help" className="mt-3 text-sm text-[var(--color-text-muted)]">
            Highlight a phrase in Your text with your mouse, Shift + arrow keys, or your phone's text selection handles.
            Choose a style, then copy the full preview. Your original text won't change.
          </p>
          <p role="status" className="mt-2 text-sm text-[var(--color-text-muted)]">
            {selection ? (output === input ? 'No characters changed in the selection.' : 'Selection styled in the preview.') : ''}
          </p>
        </>
      )}
    </TextWorkbench>
  );
}

function StyleSelect({ id, label, value, onChange }: {
  id: string;
  label: string;
  value: Style;
  onChange: (value: Style) => void;
}) {
  return (
    <label htmlFor={id} className="min-w-0 text-sm font-semibold">
      {label}
      <select id={id} className={`mt-2 ${editorField}`} value={value}
        onChange={(event) => onChange(event.target.value as Style)}>
        {Object.keys(styles).map((style) => <option key={style}>{style}</option>)}
      </select>
    </label>
  );
}
