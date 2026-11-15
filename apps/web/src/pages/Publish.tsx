import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTonConnectUI, useTonAddress } from '@tonconnect/ui-react';
import { publishSite, confirmPublish, getAccountLastTxHash } from '../api';
import StepHero from '../components/StepHero';
import { useLang } from '../context/LangContext';

type Step = 'idle' | 'uploading' | 'sign' | 'sending' | 'confirming' | 'done' | 'error';

export default function Publish() {
  const { siteId } = useParams<{ siteId: string }>();
  const navigate = useNavigate();
  const { t } = useLang();
  const [tonConnectUI] = useTonConnectUI();
  const address = useTonAddress();
  const [step, setStep] = useState<Step>('idle');
  const [error, setError] = useState<string | null>(null);
  const [tx, setTx] = useState<{
    validUntil: number;
    messages: Array<{ address: string; amount: string; payload?: string }>;
  } | null>(null);
  const [previewUrlState, setPreviewUrlState] = useState<string>('');
  const [publishedDomain, setPublishedDomain] = useState<string>('');
  const [adnlLinkUrl, setAdnlLinkUrl] = useState<string>('');

  const id = siteId ? parseInt(siteId, 10) : 0;
  const fromAddress = address ?? '';
  const connected = !!tonConnectUI?.connected;
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!id || step !== 'idle') return;
    setError(null);
    setStep('uploading');
    publishSite(id)
      .then((res) => {
        setTx(res.tx);
        setPreviewUrlState(res.previewUrl);
        setPublishedDomain(res.domain ?? '');
        setAdnlLinkUrl(res.adnlLinkUrl ?? '');
        setStep('sign');
      })
      .catch((e) => {
        setError(e?.message || t('publishFailed'));
        setStep('error');
      });
  }, [id, retryKey]);

  const onSign = async () => {
    if (!tx || !connected || !fromAddress) return;
    setError(null);
    setStep('sending');
    try {
      await tonConnectUI?.sendTransaction({
        validUntil: tx.validUntil,
        messages: tx.messages.map((m) => ({ address: m.address, amount: m.amount, payload: m.payload })),
      });
      setStep('confirming');
      const pollStart = Date.now();
      let lastHash: string | null = null;
      while (Date.now() - pollStart < 120_000) {
        await new Promise((r) => setTimeout(r, 5000));
        const hash = await getAccountLastTxHash(fromAddress);
        if (hash && hash !== lastHash) {
          lastHash = hash;
          await confirmPublish(id, hash, fromAddress);
          setStep('done');
          return;
        }
      }
      setError(t('txNotConfirmed'));
      setStep('error');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('txFailed'));
      setStep('error');
    }
  };

  if (!id) {
    return <p className="mt-8 body-copy">{t('invalidSite')}</p>;
  }

  if (step === 'uploading' || step === 'sending' || step === 'confirming') {
    const body = step === 'uploading' ? t('preparing') : step === 'sending' ? t('waitingSignature') : t('waitingConfirmation');
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
        <StepHero variant="grid" title={t('publishingTitle')} body={body} />
        <div className="mt-8 h-px w-24 overflow-hidden bg-hairline">
          <div className="h-full w-1/2 bg-ink animate-loading-bar" />
        </div>
      </div>
    );
  }

  if (step === 'sign') {
    const qrSignUrl =
      adnlLinkUrl ||
      (tx?.messages?.[0]?.address && tx?.messages?.[0]?.payload
        ? `ton://transfer/${tx.messages[0].address}?amount=${tx.messages[0].amount}&bin=${encodeURIComponent(tx.messages[0].payload)}`
        : '');
    const qrImageUrl =
      qrSignUrl &&
      `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrSignUrl)}&format=svg&color=000000&bgcolor=ffffff`;
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
        <StepHero
          variant="right"
          title={t('linkDomainTitle')}
          body={adnlLinkUrl ? t('linkDomainQrHint') : t('linkDomainSignHint')}
          compact
        />
        {qrImageUrl && (
          <div className="mt-6 flex flex-col items-start gap-2">
            <div className="rounded-ink border border-ink p-3">
              <img src={qrImageUrl} width={200} height={200} alt="QR: sign to link domain" />
            </div>
            <p className="text-[12px] text-mist">{t('scanQrHint')}</p>
          </div>
        )}
        {!connected && <p className="mt-4 text-[13px] text-graphite">{t('connectWalletToSign')}</p>}
        <div className="mt-auto pt-8">
          <button type="button" onClick={onSign} disabled={!connected} className="btn-ink">
            {t('signInWallet')}
          </button>
        </div>
      </div>
    );
  }

  if (step === 'done') {
    const tonSiteUrl = publishedDomain ? `tonsite://${publishedDomain}` : previewUrlState;
    const qrUrl =
      tonSiteUrl &&
      `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(tonSiteUrl)}&format=svg&color=000000&bgcolor=ffffff`;
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
        <StepHero variant="done" title={t('publishedTitle')} body={t('siteLiveHint')} compact />
        {publishedDomain && <p className="display-md mt-5">{publishedDomain}</p>}
        {qrUrl && (
          <a
            href={tonSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block self-start rounded-ink border border-ink p-3"
            aria-label={t('tapToOpenSite')}
          >
            <img src={qrUrl} width={200} height={200} alt="QR code: open site" />
          </a>
        )}
        <p className="mt-4 text-[12px] leading-snug text-mist">
          {adnlLinkUrl ? t('siteServedViaProxy') : t('contentMayTakeTime')}
        </p>
        <div className="mt-auto space-y-3 pt-8">
          <a href={tonSiteUrl} target="_blank" rel="noopener noreferrer" className="btn-ink">
            {t('tapToOpenSite')}
          </a>
          <button type="button" onClick={() => navigate('/sites')} className="btn-line">
            {t('mySites')}
          </button>
        </div>
      </div>
    );
  }

  if (step === 'error') {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
        <StepHero variant="left" title={t('somethingWrong')} body={error ?? undefined} compact />
        <div className="mt-auto space-y-3 pt-8">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStep('idle');
              setRetryKey((k) => k + 1);
            }}
            className="btn-ink"
          >
            {t('tryAgain')}
          </button>
          <button type="button" onClick={() => navigate(`/preview/${id}`)} className="btn-line">
            {t('backToPreview')}
          </button>
        </div>
      </div>
    );
  }

  return null;
}
