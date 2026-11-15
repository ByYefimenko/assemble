import { PRESETS } from '@ton-site-builder/templates/editor';

export default function TemplateGallery({
  value,
  onPick,
}: {
  value: string | null;
  onPick: (presetId: string) => void;
}) {
  return (
    <ul className="border-t border-hairline">
      {PRESETS.map((preset) => {
        const active = value === preset.id;
        return (
          <li key={preset.id} className="border-b border-hairline">
            <button
              type="button"
              onClick={() => onPick(preset.id)}
              aria-pressed={active}
              className="flex w-full items-center gap-4 py-4 text-left"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-ink border text-lg ${
                  active ? 'border-ink bg-ink text-paper' : 'border-hairline text-ink'
                }`}
                aria-hidden
              >
                {preset.glyph}
              </span>
              <span className="min-w-0 flex-1">
                <span className="display-md block">{preset.name}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-graphite">{preset.description}</span>
              </span>
              <span className="text-mist" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <path d="M7.5 4 L13.5 10 L7.5 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
