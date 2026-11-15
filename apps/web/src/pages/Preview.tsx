import { Link, useParams } from 'react-router-dom';
import StepHero from '../components/StepHero';
import { useLang } from '../context/LangContext';

/** Step 4: the rendered site, full width, with Publish as the only forward action. */
export default function Preview() {
  const { siteId } = useParams<{ siteId: string }>();
  const { t } = useLang();
  const id = siteId ? parseInt(siteId, 10) : 0;
  const validId = Number.isInteger(id) && id > 0;
  const apiBase = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? window.location.origin : '');
  const previewSrc = validId ? `${apiBase}/preview/${id}` : '';

  if (!validId) {
    return (
      <div className="mt-8 space-y-5">
        <h1 className="display-lg">{t('previewTitle')}</h1>
        <p className="body-copy">{t('invalidSiteId')}</p>
        <Link to="/sites" className="btn-line">
          {t('backToMySites')}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
      <StepHero variant="right" title={t('previewStepTitle')} body={t('previewStepBody')} compact />

      <div className="mt-6 overflow-hidden rounded-ink border border-ink">
        <iframe src={previewSrc} title={t('previewTitle')} className="block h-[62vh] w-full border-0 bg-paper" sandbox="allow-scripts" />
      </div>
      <div className="mt-2 flex items-center justify-between text-[12px] text-mist">
        <span>{t('livePreview')}</span>
        <a href={previewSrc} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4">
          {t('openFullSize')}
        </a>
      </div>

      <div className="mt-auto space-y-3 pt-8">
        <Link to={`/publish/${id}`} className="btn-ink">
          {t('publish')}
        </Link>
        <Link to={`/edit/${id}`} className="btn-line">
          {t('edit')}
        </Link>
      </div>
    </div>
  );
}
