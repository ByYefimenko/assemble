import { ReactNode } from 'react';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] text-graphite">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-mist">{hint}</span>}
    </label>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="input-line-soft py-2 text-[15px]"
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="input-line-soft resize-y py-2 text-[15px] leading-relaxed"
    />
  );
}

/** Segmented control for small enums. */
export function Choice<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`btn-chip ${value === o.value ? 'btn-chip-active' : ''}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Editor for repeating sub-items: links, features, FAQ entries. */
export function RepeatList<T>({
  items,
  onChange,
  blank,
  max,
  addLabel,
  render,
}: {
  items: T[];
  onChange: (next: T[]) => void;
  blank: T;
  max: number;
  addLabel: string;
  render: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
}) {
  const setAt = (i: number, patch: Partial<T>) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="border-l-2 border-hairline pl-3">
          <div className="space-y-2">{render(item, (patch) => setAt(i, patch))}</div>
          <button
            type="button"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            disabled={items.length <= 1}
            className="mt-2 text-[12px] text-graphite underline underline-offset-4 disabled:opacity-30"
          >
            Remove
          </button>
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, { ...blank }])} className="btn-chip">
          + {addLabel}
        </button>
      )}
    </div>
  );
}
