import { ReactNode } from 'react';
import Blob, { BlobVariant } from './Blob';

/**
 * The common top of a step screen: artwork bleeding to the screen edges, then
 * a serif title and one short paragraph.
 */
export default function StepHero({
  variant,
  title,
  body,
  label,
  compact = false,
  children,
}: {
  variant: BlobVariant;
  title: string;
  body?: string;
  label?: string;
  /** Shorter artwork for screens whose real content is below the fold. */
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <section>
      <div className={`-mx-5 overflow-hidden ${compact ? 'max-h-[150px]' : ''}`}>
        <Blob variant={variant} label={label} className={compact ? '-mt-6' : ''} />
      </div>
      <h1 className="display-xl mt-7 max-w-[20ch]">{title}</h1>
      {body && <p className="body-copy mt-3 max-w-[44ch]">{body}</p>}
      {children}
    </section>
  );
}
