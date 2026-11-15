import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDomains, previewUrl } from '../api';
import { useLang } from '../context/LangContext';
import { Check } from './Connect';

function siteStatusLabel(status: string, t: (key: string) => string): string {
  switch (status) {
    case 'published':
      return t('statusPublished');
    case 'failed':
      return t('statusFailed');
    case 'waiting_dns_tx':
      return t('statusWaitingDnsTx');
    case 'uploading':
      return t('statusUploading');
    default:
      return t('statusDraft');
  }
}

export default function MySites() {
  const { t } = useLang();
  const [domains, setDomains] = useState<Awaited<ReturnType<typeof getDomains>>['domains']>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDomains()
      .then((r) => r.ok && setDomains(r.domains))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (error) return <p className="mt-8 body-copy">{error}</p>;
  if (loading) return <p className="mt-8 text-[14px] text-mist">{t('loading')}</p>;

  const allSites = domains.flatMap((d) => d.sites.map((s) => ({ ...s, domainName: d.domain, verified: d.verified })));
  const publicBase = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? window.location.origin : '');

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col pt-6">
      <h1 className="display-xl">{t('mySitesTitle')}</h1>
      <p className="body-copy mt-3">{allSites.length === 0 ? t('sitesEmptyBody') : t('mySitesIntro')}</p>

      {allSites.length > 0 && (
        <ul className="mt-6">
          {allSites.map((s) => {
            const published = s.status === 'published';
            return (
              <li key={s.id} className="border-b border-hairline py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="display-md truncate">{s.domainName}</p>
                    <p className="mt-1 text-[13px] text-graphite">{siteStatusLabel(s.status, t)}</p>
                    {s.slug && (
                      <p className="mt-1 truncate text-[12px] text-mist">
                        {publicBase}/{s.slug}
                      </p>
                    )}
                  </div>
                  <span className={`check-ink ${published ? 'check-ink-on' : ''}`} aria-label={siteStatusLabel(s.status, t)}>
                    {published && <Check />}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={previewUrl(s.id)} target="_blank" rel="noopener noreferrer" className="btn-chip">
                    {t('preview')}
                  </a>
                  {s.status === 'draft' && (
                    <Link to={`/edit/${s.id}`} className="btn-chip">
                      {t('edit')}
                    </Link>
                  )}
                  {(s.status === 'draft' || s.status === 'waiting_dns_tx' || s.status === 'failed') && (
                    <Link to={`/publish/${s.id}`} className="btn-chip btn-chip-active">
                      {s.status === 'waiting_dns_tx' ? t('signTransaction') : t('publish')}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-auto pt-10">
        <Link to="/create" className="btn-ink">
          {t('goToCreate')}
        </Link>
      </div>
    </div>
  );
}
