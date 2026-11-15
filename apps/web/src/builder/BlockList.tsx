import type { Block, BlockType } from '@ton-site-builder/templates/editor';
import { useLang } from '../context/LangContext';
import BlockFields from './BlockFields';
import type { DraftAction } from './useSiteDraft';

// Section list: add, remove, reorder and edit blocks. One expands at a time
// so the list stays navigable on a phone.

const BLOCK_LABELS: Record<BlockType, { name: string; glyph: string }> = {
  profile: { name: 'Profile', glyph: '◯' },
  hero: { name: 'Headline', glyph: 'H' },
  links: { name: 'Links', glyph: '↗' },
  features: { name: 'Features', glyph: '▦' },
  text: { name: 'Text', glyph: '¶' },
  gallery: { name: 'Gallery', glyph: '▣' },
  faq: { name: 'FAQ', glyph: '?' },
  contact: { name: 'Contact', glyph: '@' },
  socials: { name: 'Socials', glyph: '◎' },
  'for-sale': { name: 'For sale', glyph: '◆' },
  divider: { name: 'Divider', glyph: '—' },
};

/** Content summary shown on the collapsed row. */
function summarise(block: Block): string {
  switch (block.type) {
    case 'profile':
      return block.name;
    case 'hero':
      return block.title;
    case 'links':
      return `${block.items.length} link${block.items.length === 1 ? '' : 's'}`;
    case 'features':
      return `${block.items.length} item${block.items.length === 1 ? '' : 's'}`;
    case 'text':
      return block.heading || block.body.slice(0, 40);
    case 'gallery':
      return `${block.items.length} image${block.items.length === 1 ? '' : 's'}`;
    case 'faq':
      return `${block.items.length} question${block.items.length === 1 ? '' : 's'}`;
    case 'contact':
      return block.telegram || block.email || 'No details yet';
    case 'socials':
      return block.items.map((i) => i.label).join(', ');
    case 'for-sale':
      return `${block.domain}, ${block.priceTon} TON`;
    case 'divider':
      return block.style;
    default:
      return '';
  }
}

export default function BlockList({
  blocks,
  openBlockId,
  addableTypes,
  dispatch,
}: {
  blocks: Block[];
  openBlockId: string | null;
  addableTypes: readonly BlockType[];
  dispatch: (action: DraftAction) => void;
}) {
  const { t } = useLang();
  return (
    <div>
      <ul className="border-t border-hairline">
        {blocks.map((block, i) => {
          const open = openBlockId === block.id;
          const meta = BLOCK_LABELS[block.type];
          return (
            <li key={block.id} className="border-b border-hairline">
              <div className="flex items-center gap-3 py-3">
                <button
                  type="button"
                  onClick={() => dispatch({ kind: 'openBlock', id: open ? null : block.id })}
                  aria-expanded={open}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-ink border font-serif text-[15px] ${
                      open ? 'border-ink bg-ink text-paper' : 'border-hairline text-ink'
                    }`}
                    aria-hidden
                  >
                    {meta.glyph}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium text-ink">{meta.name}</span>
                    <span className="block truncate text-[12px] text-graphite">{summarise(block)}</span>
                  </span>
                </button>

                <div className="flex shrink-0 items-center">
                  <IconButton
                    label="Move up"
                    disabled={i === 0}
                    onClick={() => dispatch({ kind: 'moveBlock', id: block.id, delta: -1 })}
                  >
                    <path d="M10 15V5M5 10l5-5 5 5" />
                  </IconButton>
                  <IconButton
                    label="Move down"
                    disabled={i === blocks.length - 1}
                    onClick={() => dispatch({ kind: 'moveBlock', id: block.id, delta: 1 })}
                  >
                    <path d="M10 5v10M5 10l5 5 5-5" />
                  </IconButton>
                  <IconButton
                    label="Remove section"
                    disabled={blocks.length <= 1}
                    onClick={() => dispatch({ kind: 'removeBlock', id: block.id })}
                  >
                    <path d="M5 5l10 10M15 5L5 15" />
                  </IconButton>
                </div>
              </div>

              {open && (
                <div className="space-y-4 pb-5 pl-12">
                  <BlockFields block={block} onChange={(patch) => dispatch({ kind: 'updateBlock', id: block.id, patch })} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-5">
        <p className="mb-2 text-[13px] text-graphite">{t('addSection')}</p>
        <div className="flex flex-wrap gap-2">
          {addableTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => dispatch({ kind: 'addBlock', blockType: type })}
              className="btn-chip gap-2"
            >
              <span className="font-serif" aria-hidden>
                {BLOCK_LABELS[type].glyph}
              </span>
              {BLOCK_LABELS[type].name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-9 w-8 items-center justify-center text-ink transition-opacity disabled:opacity-20"
    >
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
