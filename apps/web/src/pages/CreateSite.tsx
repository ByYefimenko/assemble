import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PRESETS, SiteDocument, getPreset } from '@ton-site-builder/templates/editor';
import { createSite, getDomains } from '../api';
import SiteBuilder from '../builder/SiteBuilder';
import StepHero from '../components/StepHero';
import { useLang } from '../context/LangContext';

const DEFAULT_PRESET = PRESETS[0].id;

/** Step 3: design the site. */
export default function CreateSite() {
  const navigate = useNavigate();
  const { t } = useLang();

  const [domains, setDomains] = useState<Awaited<ReturnType<typeof getDomains>>['domains']>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [domainId, setDomainId] = useState('');
  const [saleDomain, setSaleDomain] = useState('');
  const [slug, setSlug] = useState('');
  const [presetId, setPresetId] = useState(DEFAULT_PRESET);

  const initialDoc = useMemo<SiteDocument>(() => getPreset(DEFAULT_PRESET)!.build(), []);

  useEffect(() => {
    getDomains()
      .then((r) => {
        if (!r.ok) return;
        setDomains(r.domains);
        const first = r.domains.find((d) => d.verified);
        if (first) setDomainId(String(first.id));
      })
      .catch(() => setLoadError(t('loadDomainsFailed')))
      .finally(() => setLoading(false));
  }, [t]);

  const verifiedDomains = domains.filter((d) => d.verified);
  const selectedDomain = domains.find((d) => String(d.id) === domainId)?.domain ?? '';
  const isForSale = presetId === 'for-sale';
  const effectiveDomain = (isForSale ? saleDomain.trim() || selectedDomain : selectedDomain)
    .trim()
    .toLowerCase();

  useEffect(() => {
    if (isForSale && selectedDomain) setSaleDomain(selectedDomain);
  }, [isForSale, selectedDomain]);

  const publicBase =
    import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? window.location.origin : '');

  // A for-sale page advertises the domain it is attached to, so the selection
  // above feeds the block instead of being typed twice.
  const applyDomain = useCallback(
    (d: SiteDocument): SiteDocument => {
      if (!effectiveDomain) return d;
      const needsSync = d.blocks.some((b) => b.type === 'for-sale' && b.domain !== effectiveDomain);
      if (!needsSync) return d;
      return {
        ...d,
        blocks: d.blocks.map((b) => (b.type === 'for-sale' ? { ...b, domain: effectiveDomain } : b)),
      };
    },
    [effectiveDomain]
  );

  const submit = (doc: SiteDocument) => {
    if (!effectiveDomain) {
      setFormError(isForSale ? t('enterDomainRequired') : t('selectDomainRequired'));
      return;
    }
    setFormError(null);
    setSubmitting(true);
    createSite({
      domain: effectiveDomain,
      template: presetId,
      data: doc as unknown as Record<string, unknown>,
      slug: slug.trim() || undefined,
    })
      .then((r) => {
        if (r.ok) navigate(`/preview/${r.siteId}`);
      })
      .catch((e: Error) => setFormError(e.message))
      .finally(() => setSubmitting(false));
  };

  if (loading) return <p className="mt-8 text-[14px] text-mist">{t('loading')}</p>;

  if (loadError) {
    return (
      <div className="mt-8 space-y-5">
        <p className="body-copy">{loadError}</p>
        <Link to="/" className="btn-line">
          {t('home')}
        </Link>
      </div>
    );
  }

  const header = (
    <div>
      <StepHero variant="grid" title={t('designTitle')} body={t('designBody')} compact />

      {verifiedDomains.length === 0 && !isForSale ? (
        <div className="mt-6 space-y-4">
          <p className="body-copy">{t('noVerifiedDomains')}</p>
          <Link to="/domains" className="btn-line">
            {t('goToDomains')}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[13px] text-graphite">{t('domainLabel')}</span>
            {isForSale ? (
              <input
                type="text"
                value={saleDomain}
                onChange={(e) => setSaleDomain(e.target.value)}
                placeholder={t('domainExamplePlaceholder')}
                className="input-line"
              />
            ) : (
              <select value={domainId} onChange={(e) => setDomainId(e.target.value)} className="input-line">
                <option value="">{t('selectDomain')}</option>
                {verifiedDomains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.domain}
                  </option>
                ))}
              </select>
            )}
          </label>

          <label className="block">
            <span className="mb-1 block text-[13px] text-graphite">{t('previewUrlSlug')}</span>
            <input
              type="text"
              value={slug}
              onChange={(e) =>
                setSlug(e.target.value.replace(/[^a-z0-9-]/gi, '').toLowerCase().slice(0, 64))
              }
              placeholder={t('slugPlaceholder')}
              autoCapitalize="none"
              className="input-line-soft"
            />
            <span className="mt-1.5 block truncate text-[12px] text-mist">
              {publicBase}/{slug || t('slugPlaceholder')}
            </span>
          </label>
        </div>
      )}
    </div>
  );

  return (
    <SiteBuilder
      initialDoc={initialDoc}
      presetId={presetId}
      onPresetChange={setPresetId}
      header={header}
      docTransform={applyDomain}
      footer={(doc) => (
        <div className="space-y-3 pt-2">
          {formError && <p className="text-[13px] text-ink">{formError}</p>}
          <button
            type="button"
            onClick={() => submit(doc)}
            disabled={submitting || (verifiedDomains.length === 0 && !isForSale)}
            className="btn-ink"
          >
            {submitting ? t('creating') : t('nextStep')}
          </button>
        </div>
      )}
    />
  );
}
