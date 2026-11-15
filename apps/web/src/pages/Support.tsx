import { useEffect, useState } from 'react';
import { getSupportConfig } from '../api';
import { useLang } from '../context/LangContext';
import GitHubLink from '../components/GitHubLink';

export default function Support() {
  const { t } = useLang();
  const [config, setConfig] = useState<Awaited<ReturnType<typeof getSupportConfig>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSupportConfig()
      .then(setConfig)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="mt-8 text-[14px] text-mist">{t('loading')}</p>;
  if (error) return <p className="mt-8 body-copy">{error}</p>;

  const hasContact = !!(config?.contactTelegram || config?.contactX || config?.contactEmail);

  return (
    <div className="pt-6">
      <h1 className="display-xl">{t('supportTitle')}</h1>
      <p className="body-copy mt-3">{t('supportIntro')}</p>

      {config?.donateTonAddress && (
        <section className="mt-8 border-t border-hairline pt-5">
          <h2 className="display-md">{t('donateTon')}</h2>
          {config.donateText && <p className="body-copy mt-2">{config.donateText}</p>}
          <p className="mt-3 break-all font-mono text-[13px] text-ink">{config.donateTonAddress}</p>
        </section>
      )}

      <section className="mt-8 border-t border-hairline pt-5">
        <h2 className="display-md">{t('contact')}</h2>
        {hasContact ? (
          <ul className="mt-3 space-y-2 text-[15px]">
            {config?.contactTelegram && (
              <li className="flex justify-between gap-4">
                <span className="text-graphite">Telegram</span>
                <span className="text-ink">{config.contactTelegram}</span>
              </li>
            )}
            {config?.contactX && (
              <li className="flex justify-between gap-4">
                <span className="text-graphite">X</span>
                <span className="text-ink">{config.contactX}</span>
              </li>
            )}
            {config?.contactEmail && (
              <li className="flex justify-between gap-4">
                <span className="text-graphite">Email</span>
                <span className="text-ink">{config.contactEmail}</span>
              </li>
            )}
          </ul>
        ) : (
          <p className="body-copy mt-2">{t('noContactConfigured')}</p>
        )}
      </section>

      <section className="mt-8 border-t border-hairline pt-5">
        <h2 className="display-md">{t('sourceCode')}</h2>
        <p className="body-copy mt-2">{t('sourceCodeBody')}</p>
        <GitHubLink withLabel className="mt-3 underline underline-offset-4" />
      </section>

      <p className="mt-12 text-[12px] text-mist">{t('madeWith')}</p>
    </div>
  );
}
