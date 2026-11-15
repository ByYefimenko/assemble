import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TonConnectButton, useTonAddress, useTonConnectUI } from '@tonconnect/ui-react';
import { linkWallet } from '../api';
import StepHero from '../components/StepHero';
import { useLang } from '../context/LangContext';

/** Step 1: connect a wallet. Linking happens silently once connected. */
export default function Connect() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [tonConnectUI] = useTonConnectUI();
  const address = useTonAddress();
  const [linkError, setLinkError] = useState<string | null>(null);

  const connected = !!tonConnectUI?.connected && !!address;

  useEffect(() => {
    if (!connected) {
      setLinkError(null);
      return;
    }
    const account = tonConnectUI?.wallet?.account;
    if (account?.chain === '-239' || account?.chain === 'mainnet') {
      linkWallet(account.address, account.chain)
        .then(() => setLinkError(null))
        .catch(() => setLinkError(t('walletLinkFailed')));
    }
  }, [connected, address, tonConnectUI?.wallet, t]);

  const shortAddress = address ? `${address.slice(0, 6)}…${address.slice(-6)}` : '';

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
      <StepHero
        key={connected ? 'connected' : 'idle'}
        variant={connected ? 'done' : 'right'}
        title={t('connectTitle')}
        body={t('connectBody')}
      />

      <div className="mt-8 flex items-center justify-between border-b border-hairline pb-4">
        <div className="min-w-0">
          <p className="text-[15px] font-medium text-ink">
            {connected ? t('walletConnected') : t('walletNotConnected')}
          </p>
          {connected && <p className="mt-0.5 truncate text-[13px] text-graphite">{shortAddress}</p>}
        </div>
        <span className={`check-ink ${connected ? 'check-ink-on' : ''}`} aria-hidden>
          {connected && <Check />}
        </span>
      </div>

      <div className="mt-5">
        <TonConnectButton />
      </div>
      {linkError && <p className="mt-3 text-[13px] text-ink">{linkError}</p>}

      <div className="mt-auto pt-10">
        <button type="button" onClick={() => navigate('/domains')} disabled={!connected} className="btn-ink">
          {t('nextStep')}
        </button>
      </div>
    </div>
  );
}

export function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3 8.5 L6.5 12 L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}
