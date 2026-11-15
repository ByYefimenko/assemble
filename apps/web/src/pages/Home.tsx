import { useTonConnectUI } from '@tonconnect/ui-react';
import { useNavigate } from 'react-router-dom';
import Blob from '../components/Blob';
import Logo from '../components/Logo';
import { useLang } from '../context/LangContext';

/** Cover: masthead, artwork, title, byline, one action. */
export default function Home() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [tonConnectUI] = useTonConnectUI();
  const connected = !!tonConnectUI?.connected;

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
      <div className="pt-1">
        <Logo size={26} />
      </div>

      <div className="-mx-5 mt-4">
        <Blob variant="cover" />
      </div>

      <h1 className="display-xl mt-9 max-w-[16ch]">{t('coverTitle')}</h1>
      <p className="mt-3 text-[13px] text-graphite">{t('coverByline')}</p>
      <p className="body-copy mt-5 max-w-[42ch]">{t('coverBody')}</p>

      <div className="mt-auto pt-10">
        <button
          type="button"
          onClick={() => navigate(connected ? '/domains' : '/connect')}
          className="btn-ink"
        >
          {connected ? t('continueLabel') : t('getStarted')}
        </button>
      </div>
    </div>
  );
}
