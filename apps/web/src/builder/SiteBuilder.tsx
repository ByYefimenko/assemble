import { ReactNode, useMemo, useState } from 'react';
import type { SiteDocument } from '@ton-site-builder/templates/editor';
import { useLang } from '../context/LangContext';
import BlockList from './BlockList';
import LivePreview from './LivePreview';
import TemplateGallery from './TemplateGallery';
import ThemePanel from './ThemePanel';
import { useSiteDraft } from './useSiteDraft';

// Shared by Create and Edit; the two differ only in what they pass in and
// what they do on submit.

export type BuilderTab = 'design' | 'sections' | 'theme';

export interface SiteBuilderProps {
  initialDoc: SiteDocument;
  /** Preset id, highlighted in the gallery. */
  presetId: string | null;
  onPresetChange: (presetId: string) => void;
  /** Rendered above the tabs: domain and slug. */
  header?: ReactNode;
  /** Rendered at the bottom: the submit button and any errors. */
  footer?: (doc: SiteDocument) => ReactNode;
  showGallery?: boolean;
  /**
   * Applied to the draft before preview and submit, without being stored.
   * Create uses it to push the selected domain into a for-sale block.
   */
  docTransform?: (doc: SiteDocument) => SiteDocument;
}

export default function SiteBuilder({
  initialDoc,
  presetId,
  onPresetChange,
  header,
  footer,
  showGallery = true,
  docTransform,
}: SiteBuilderProps) {
  const { t } = useLang();
  const { doc, openBlockId, dispatch, addableTypes } = useSiteDraft(initialDoc);
  const [tab, setTab] = useState<BuilderTab>(showGallery ? 'design' : 'sections');

  const effectiveDoc = useMemo(() => (docTransform ? docTransform(doc) : doc), [doc, docTransform]);

  const tabs: Array<{ id: BuilderTab; label: string }> = [
    { id: 'design', label: t('templateTab') },
    { id: 'sections', label: t('sectionsTab') },
    { id: 'theme', label: t('styleTab') },
  ].filter((x) => showGallery || x.id !== 'design') as Array<{ id: BuilderTab; label: string }>;

  return (
    <div className="space-y-6">
      {header}

      <LivePreview doc={effectiveDoc} />

      <div className="flex gap-6 border-b border-hairline" role="tablist">
        {tabs.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={tab === x.id}
            onClick={() => setTab(x.id)}
            className={`tab-line ${tab === x.id ? 'tab-line-active' : ''}`}
          >
            {x.label}
          </button>
        ))}
      </div>

      {tab === 'design' && showGallery && (
        <div className="space-y-3">
          <p className="text-[13px] text-graphite">{t('templateHint')}</p>
          <TemplateGallery
            value={presetId}
            onPick={(id) => {
              onPresetChange(id);
              dispatch({ kind: 'preset', presetId: id });
              setTab('sections');
            }}
          />
        </div>
      )}

      {tab === 'sections' && (
        <BlockList blocks={doc.blocks} openBlockId={openBlockId} addableTypes={addableTypes} dispatch={dispatch} />
      )}

      {tab === 'theme' && (
        <ThemePanel
          theme={doc.theme}
          layout={doc.layout}
          onTheme={(patch) => dispatch({ kind: 'theme', patch })}
          onLayout={(layout) => dispatch({ kind: 'layout', layout })}
        />
      )}

      {footer?.(effectiveDoc)}
    </div>
  );
}
