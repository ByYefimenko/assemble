import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDomains, verifyDomain } from '../api';
import StepHero from '../components/StepHero';
import { useLang } from '../context/LangContext';
import { Check } from './Connect';

/** Step 2: verify .ton domains. Each domain is a checklist row. */
export default function Domains() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [domains, setDomains] = useState<Awaited<ReturnType<typeof getDomains>>['domains']>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    getDomains()
      .then((r) => {
        if (r.ok) setDomains(r.domains);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const onVerify = () => {
    const domain = input.trim().toLowerCase();
    if (!domain) return;
    if (!domain.endsWith('.ton')) {
      setVerifyError(t('domainMustEndTon'));
      return;
    }
    setVerifying(true);
    setVerifyError(null);
    verifyDomain(domain)
      .then((r) => {
        if (r.ok) setInput('');
        else setVerifyError(t('domainOwnerMismatch'));
        load();
      })
      .catch((e: Error) => setVerifyError(e.message || t('verificationFailed')))
      .finally(() => setVerifying(false));
  };

  const anyVerified = domains.some((d) => d.verified);

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
      <StepHero variant="left" title={t('domainsStepTitle')} body={t('domainsStepBody')} />

      <form
        className="mt-7 flex items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onVerify();
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('domainPlaceholder')}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="input-line flex-1"
          aria-label={t('addDomainLabel')}
        />
        <button type="submit" disabled={verifying || !input.trim()} className="btn-chip h-11 shrink-0 px-4">
          {verifying ? t('loading') : t('verify')}
        </button>
      </form>
      {verifyError && <p className="mt-3 text-[13px] leading-snug text-ink">{verifyError}</p>}
      {error && <p className="mt-3 text-[13px] text-ink">{error}</p>}

      <div className="mt-8">
        <p className="text-[13px] text-graphite">{t('domainsChecklist')}</p>
        {loading ? (
          <p className="mt-3 text-[14px] text-mist">{t('loading')}</p>
        ) : domains.length === 0 ? (
          <p className="mt-3 text-[14px] text-mist">{t('noDomainsBody')}</p>
        ) : (
          <ul className="mt-1">
            {domains.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-4 border-b border-hairline py-4">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-ink">{d.domain}</p>
                  <p className="mt-0.5 text-[13px] text-graphite">{d.verified ? t('verified') : t('notVerified')}</p>
                </div>
                <span className={`check-ink ${d.verified ? 'check-ink-on' : ''}`} aria-hidden>
                  {d.verified && <Check />}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-auto pt-10">
        <button type="button" onClick={() => navigate('/create')} disabled={!anyVerified} className="btn-ink">
          {t('nextStep')}
        </button>
      </div>
    </div>
  );
}
