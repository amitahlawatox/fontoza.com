import { useState } from 'react';

const TEMPLATES = [
  (name: string, keywords: string[], _platform: string) =>
    `✨ ${name} | ${keywords.slice(0, 2).join(' & ')} enthusiast\n📍 Creating content you'll love\n👇 New post every week`,

  (name: string, keywords: string[], platform: string) =>
    `${name} 🌟\n${keywords.slice(0, 3).map((k) => `#${k.replace(/\s+/g, '')}`).join(' ')}\n💌 ${platform === 'Instagram' ? 'DM for collabs' : 'Follow for more'}`,

  (name: string, keywords: string[], _platform: string) =>
    `Hi, I'm ${name} 👋\nPassionate about ${keywords.slice(0, 2).join(', ')}\n🔗 Link below for more`,

  (name: string, keywords: string[], platform: string) =>
    `${name} • ${keywords[0] ?? 'Creator'}\n${platform} content creator\n✉️ Business: contact@example.com`,

  (name: string, keywords: string[], _platform: string) =>
    `🎯 ${keywords[0] ?? 'Content'} | ${keywords[1] ?? 'Creator'}\n👤 ${name}\n📲 New content every week`,

  (name: string, keywords: string[], _platform: string) =>
    `${name} ✦\n${keywords.map((k) => `✦ ${k}`).slice(0, 3).join('\n')}`,

  (name: string, keywords: string[], platform: string) =>
    `Not just another ${platform} account.\n${name} — ${keywords.slice(0, 2).join(', ')} content.\n📌 Save this profile.`,

  (name: string, keywords: string[], _platform: string) =>
    `💡 ${keywords[0] ?? 'Ideas'} that inspire\n🖊️ By ${name}\n↓ See latest work`,
];

export default function BioGenerator() {
  const [name, setName] = useState('');
  const [keywords, setKeywords] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [bios, setBios] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');

  function generate(profileName = name, topics = keywords, destination = platform) {
    if (!profileName.trim()) return;
    const kws = topics
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)
      .slice(0, 5);
    const generated = TEMPLATES.map((t) => t(profileName.trim(), kws.length ? kws : ['content', 'creator', 'lifestyle'], destination));
    setBios(generated);
    setFeedback('Eight editable bio ideas are ready.');
  }

  async function copy(text: string, idx: number, button: HTMLButtonElement) {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(`Bio idea ${idx + 1} copied.`);
    } catch {
      const editor = button.ownerDocument.getElementById(`bio-idea-${idx}`);
      if (editor instanceof HTMLTextAreaElement) { editor.focus(); editor.select(); }
      setFeedback('Automatic copy was unavailable. Select and copy the bio text manually.');
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bio-name" className="mb-1 block text-sm font-semibold text-[var(--color-text)]">
              Name or alias (required)
            </label>
            <input
              id="bio-name"
              type="text"
              aria-required="true"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Johnson"
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
            />
          </div>
          <div>
            <label htmlFor="bio-platform" className="mb-1 block text-sm font-semibold text-[var(--color-text)]">
              Platform
            </label>
            <select
              id="bio-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm text-[var(--color-text)] focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
            >
              {['Instagram', 'TikTok', 'Twitter / X', 'YouTube', 'LinkedIn'].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="bio-topics" className="mb-1 block text-sm font-semibold text-[var(--color-text)]">
            Keywords / niche (comma-separated)
          </label>
          <input
            id="bio-topics"
            type="text"
            maxLength={240}
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="e.g. fitness, travel, photography, food"
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
          />
        </div>

        <button
          type="button"
          onClick={() => generate()}
          disabled={!name.trim()}
          className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Generate Bio Ideas
        </button>
        <button type="button" className="min-h-11 rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold"
          onClick={() => {
            setName('Maya');
            setKeywords('sketchbooks, drawing prompts');
            generate('Maya', 'sketchbooks, drawing prompts');
          }}>
          Load an example
        </button>
      </div>

      {bios.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {bios.map((bio, i) => (
            <div
              key={i}
              className="flex flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
            >
              <label htmlFor={`bio-idea-${i}`} className="mb-2 text-sm font-semibold">Edit bio idea {i + 1}</label>
              <textarea id={`bio-idea-${i}`} rows={4} value={bio}
                onChange={(event) => {
                  const value = event.target.value;
                  setBios((current) => current.map((item, index) => index === i ? value : item));
                  setFeedback('');
                }}
                className="mb-3 w-full min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-base leading-relaxed text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-indigo-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[var(--color-text-muted)]">{[...bio].length} code points</span>
                <button type="button" aria-label={`Copy bio idea ${i + 1}`} disabled={!bio}
                  onClick={(event) => void copy(bio, i, event.currentTarget)}
                  className="min-h-11 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                  Copy
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p role="status" className="text-sm text-[var(--color-text-muted)]">{feedback}</p>

      {!bios.length && (
        <div className="rounded-2xl border border-dashed border-[var(--color-border)] p-8 text-center text-sm text-[var(--color-text-muted)]">
          Enter your name and keywords above to generate 8 bio ideas.
        </div>
      )}
    </div>
  );
}
