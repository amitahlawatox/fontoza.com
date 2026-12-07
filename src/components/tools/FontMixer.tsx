import { useState } from 'react';
import { mixLineStyles } from '../../lib/text-workbench';
import type { MixMode, StyleMap } from '../../lib/text-workbench';
import { BOLD_MAP } from '../../lib/unicode/maps/bold';
import { CURSIVE_MAP } from '../../lib/unicode/maps/cursive';
import { GOTHIC_MAP } from '../../lib/unicode/maps/gothic';
import { ITALIC_MAP } from '../../lib/unicode/maps/italic';
import { MONOSPACE_MAP } from '../../lib/unicode/maps/monospace';
import { SANS_BOLD_MAP } from '../../lib/unicode/maps/sans-bold';
import TextWorkbench, { editorField } from './TextWorkbench';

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

export default function FontMixer() {
  const [input, setInput] = useState('');
  const [first, setFirst] = useState<Style>('Bold');
  const [second, setSecond] = useState<Style>('Plain');
  const [mode, setMode] = useState<MixMode>('lead');

  return (
    <TextWorkbench id="font-mixer" input={input} onInput={setInput}
      output={mixLineStyles(input, styles[first], styles[second], mode)}
      sample={'Sketch club\nDraw a little every day.\n\nNew prompts on Fridays ✏️'}>
      <fieldset className="grid gap-3 sm:grid-cols-3">
        <legend className="mb-2 text-sm font-bold">Choose how to mix two styles</legend>
        <label htmlFor="font-mixer-mode" className="min-w-0 text-sm font-semibold">
          Apply styles to
          <select id="font-mixer-mode" className={`mt-2 ${editorField}`} value={mode}
            onChange={(event) => setMode(event.target.value as MixMode)}>
            <option value="lead">First line, then remaining lines</option>
            <option value="alternate">Alternating lines</option>
          </select>
        </label>
        <StyleSelect id="font-mixer-first" label={mode === 'lead' ? 'First line style' : 'Odd line style'}
          value={first} onChange={setFirst} />
        <StyleSelect id="font-mixer-second" label={mode === 'lead' ? 'Remaining lines style' : 'Even line style'}
          value={second} onChange={setSecond} />
      </fieldset>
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
