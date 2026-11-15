import { ReactNode, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import Logo from './Logo';
import GitHubLink from './GitHubLink';

export const TOTAL_STEPS = 4;

/** Which step of the pipeline a route belongs to, and where "back" leads. */
function routeMeta(pathname: string): {
  step: number | null;
  back: string | null;
} {
  if (pathname === '/') return { step: null, back: null };
  if (pathname === '/connect') return { step: 1, back: '/' };
  if (pathname === '/domains') return { step: 2, back: '/connect' };
  if (pathname === '/create') return { step: 3, back: '/domains' };
  if (pathname.startsWith('/preview/')) return { step: 4, back: '/sites' };
  if (pathname.startsWith('/publish/')) return { step: 4, back: null };
  if (pathname.startsWith('/edit/')) return { step: 3, back: '/sites' };
  return { step: null, back: '/' };
}

export default function Layout({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const navigate = useNavigate();
  const { t, lang, setLang } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const { step, back } = routeMeta(loc.pathname);
  const isCover = loc.pathname === '/';

  useEffect(() => {
    setMenuOpen(false);
  }, [loc.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const stepLabel = step ? t('stepOf').replace('{n}', String(step)).replace('{total}', String(TOTAL_STEPS)) : '';

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-lg items-center justify-between px-4">
          <div className="flex w-14 items-center">
            {back ? (
              <button
                type="button"
                onClick={() => navigate(back)}
                aria-label={t('back')}
                className="-ml-2 flex h-10 w-10 items-center justify-center text-ink"
              >
                <ChevronLeft />
              </button>
            ) : isCover ? null : (
              <Link to="/" aria-label={t('home')} className="-ml-2 flex h-10 w-10 items-center justify-center">
                <ChevronLeft />
              </Link>
            )}
          </div>

          <div className="flex-1 text-center">
            {isCover ? (
              <span className="sr-only">Assemble</span>
            ) : step ? (
              <span className="text-[13px] text-graphite">{stepLabel}</span>
            ) : (
              <Logo size={18} />
            )}
          </div>

          <div className="flex w-14 items-center justify-end">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('menu')}
              aria-expanded={menuOpen}
              className="-mr-2 flex h-10 w-10 items-center justify-center text-ink"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg px-5 pb-12">{children}</main>

      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-paper" role="dialog" aria-modal="true" aria-label={t('menu')}>
          <div className="mx-auto flex h-full w-full max-w-lg flex-col px-5">
            <div className="flex h-14 items-center justify-between">
              <Logo size={20} />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t('close')}
                className="-mr-2 flex h-10 w-10 items-center justify-center"
              >
                <CloseIcon />
              </button>
            </div>

            <nav className="mt-10 flex flex-col">
              <MenuLink to="/" label={t('home')} current={loc.pathname === '/'} />
              <MenuLink to="/connect" label={t('menuStartOver')} current={false} />
              <MenuLink to="/sites" label={t('mySites')} current={loc.pathname === '/sites'} />
              <MenuLink to="/support" label={t('support')} current={loc.pathname === '/support'} />
            </nav>

            <div className="mt-auto flex items-end justify-between pb-10">
              <div>
                <p className="mb-3 text-[13px] text-graphite">{t('language')}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`btn-chip ${lang === 'en' ? 'btn-chip-active' : ''}`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('ru')}
                    className={`btn-chip ${lang === 'ru' ? 'btn-chip-active' : ''}`}
                  >
                    Русский
                  </button>
                </div>
              </div>
              <GitHubLink className="mb-1" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuLink({ to, label, current }: { to: string; label: string; current: boolean }) {
  return (
    <Link
      to={to}
      aria-current={current ? 'page' : undefined}
      className={`display-lg flex items-center justify-between border-b border-hairline py-5 ${current ? '' : 'text-ink'}`}
    >
      <span>{label}</span>
      <span className="text-mist" aria-hidden>
        <ChevronRight />
      </span>
    </Link>
  );
}

function ChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M12.5 4 L6.5 10 L12.5 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M7.5 4 L13.5 10 L7.5 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M3 6h14M3 10h14M7 14h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}
