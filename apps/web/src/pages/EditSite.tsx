import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { SiteDocument } from '@ton-site-builder/templates/editor';
import { getSite, updateSite } from '../api';
import SiteBuilder from '../builder/SiteBuilder';
import StepHero from '../components/StepHero';
import { useLang } from '../context/LangContext';

export default function EditSite() {
  const { siteId } = useParams<{ siteId: string }>();
  const navigate = useNavigate();
  const { t } = useLang();
  const id = siteId ? parseInt(siteId, 10) : 0;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [doc, setDoc] = useState<SiteDocument | null>(null);
  const [presetId, setPresetId] = useState<string>('');
  const [slug, setSlug] = useState('');
  const [domainName, setDomainName] = useState('');
  /** True when the loaded row predates the block model. */
  const [wasLegacy, setWasLegacy] = useState(false);

  useEffect(() => {
    if (!id || !Number.isInteger(id) || id <= 0) {
      setError(t('invalidSiteId'));
      setLoading(false);
      return;
    }
    getSite(id)
      .then((r) => {
        if (!r.ok || !r.site) {
          setError(t('siteNotFound'));
          return;
        }
        const s = r.site;
        if (s.status !== 'draft') {
          setError(t('onlyDraftsEditable'));
          return;
        }
        if (!s.doc) {
          setError(t('siteNotFound'));
          return;
        }
        setDoc(s.doc);
        setPresetId(s.template);
        setSlug(s.slug || '');
        setDomainName(s.domainName || '');

        const parsed = JSON.parse(s.data_json) as { version?: number };
        setWasLegacy(parsed.version !== 2);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, t]);

  const submit = (next: SiteDocument) => {
    setError(null);
    setSubmitting(true);
    updateSite(id, {
      template: presetId,
      data: next as unknown as Record<string, unknown>,
      slug: slug.trim() || null,
    })
      .then(() => navigate(`/preview/${id}`))
      .catch((e: Error) => setError(e.message))
      .finally(() => setSubmitting(false));
  };

  if (loading) return <p className="mt-8 text-[14px] text-mist">{t('loading')}</p>;

  if (error && !doc) {
    return (
      <div className="mt-8 space-y-5">
        <p className="body-copy">{error}</p>
        <button type="button" onClick={() => navigate('/sites')} className="btn-line">
          {t('backToMySites')}
        </button>
      </div>
    );
  }

  if (!doc) return null;

  const header = (
    <div>
      <StepHero variant="grid" title={t('editSite')} body={domainName || undefined} compact />

      {wasLegacy && <p className="mt-5 border-l-2 border-ink pl-3 text-[13px] leading-snug text-graphite">{t('legacyConverted')}</p>}

      <label className="mt-6 block">
        <span className="mb-1 block text-[13px] text-graphite">{t('previewUrlSlug')}</span>
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value.replace(/[^a-z0-9-]/gi, '').toLowerCase().slice(0, 64))}
          placeholder={t('slugPlaceholder')}
          autoCapitalize="none"
          className="input-line-soft"
        />
      </label>
    </div>
  );

  return (
    <SiteBuilder
      // The draft seeds from initialDoc on mount only, so key by id to get a
      // fresh builder when navigating between sites.
      key={id}
      initialDoc={doc}
      presetId={presetId}
      onPresetChange={setPresetId}
      header={header}
      // Swapping preset would discard existing content.
      showGallery={false}
      footer={(next) => (
        <div className="space-y-3 pt-2">
          {error && <p className="text-[13px] text-ink">{error}</p>}
          <button type="button" onClick={() => submit(next)} disabled={submitting} className="btn-ink">
            {submitting ? t('saving') : t('saveChanges')}
          </button>
        </div>
      )}
    />
  );
}
