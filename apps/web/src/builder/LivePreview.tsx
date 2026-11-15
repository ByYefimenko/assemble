import type { SiteDocument } from '@ton-site-builder/templates/editor';
import { useLang } from '../context/LangContext';
import { useLivePreview } from './useLivePreview';

/**
 * Live preview of the draft, fed through `srcdoc` so nothing has to be saved
 * first. `sandbox` is empty by design: rendered sites are static, and the
 * frame must not reach the Mini App origin or run user-entered script.
 */
export default function LivePreview({ doc, className = '' }: { doc: SiteDocument; className?: string }) {
  const { t } = useLang();
  const { html, pending, invalid } = useLivePreview(doc);

  return (
    <div className={className}>
      <div className="relative overflow-hidden rounded-ink border border-ink">
        {html ? (
          <iframe srcDoc={html} title="Site preview" sandbox="" className="block h-[440px] w-full border-0 bg-paper" />
        ) : (
          <div className="flex h-[440px] items-center justify-center text-[14px] text-mist">
            {pending ? t('rendering') : t('nothingToPreview')}
          </div>
        )}
        {/* Dim a stale render rather than clearing it. */}
        {(pending || invalid) && html && <div className="pointer-events-none absolute inset-0 bg-paper/40" />}
      </div>

      <div className="mt-2 flex items-center justify-between text-[12px] text-mist">
        <span>{invalid ? t('lastValid') : t('livePreview')}</span>
        {pending && <span>{t('updating')}</span>}
      </div>
    </div>
  );
}
