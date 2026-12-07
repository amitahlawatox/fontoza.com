import { useState } from 'react';
import { cleanLineBreaks } from '../../lib/text-workbench';
import type { BlankLineMode } from '../../lib/text-workbench';
import TextWorkbench, { editorField } from './TextWorkbench';

export default function LineBreakGenerator() {
  const [input, setInput] = useState('');
  const [blankLines, setBlankLines] = useState<BlankLineMode>('collapse');
  const [trimEdges, setTrimEdges] = useState(true);

  return (
    <TextWorkbench id="line-break" input={input} onInput={setInput}
      output={cleanLineBreaks(input, trimEdges, blankLines)}
      sample={'  Weekend photo walk 📷  \n\n\nMeet at the station at 10.\nBring water and a spare battery.  \n\n\nSee you there!'}>
      <fieldset className="grid gap-3 sm:grid-cols-2 sm:items-end">
        <legend className="mb-2 text-sm font-bold">Spacing options</legend>
        <label htmlFor="line-break-mode" className="block text-sm font-semibold">
          Blank lines
          <select id="line-break-mode" className={`mt-2 ${editorField}`} value={blankLines}
            onChange={(event) => setBlankLines(event.target.value as BlankLineMode)}>
            <option value="collapse">Keep one blank line between sections</option>
            <option value="keep">Keep all blank lines</option>
            <option value="remove">Remove blank lines</option>
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm font-semibold">
          <input type="checkbox" className="size-5 accent-indigo-600" checked={trimEdges}
            onChange={(event) => setTrimEdges(event.target.checked)} />
          Trim spaces at the start and end of each line
        </label>
      </fieldset>
    </TextWorkbench>
  );
}
