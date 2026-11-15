import Logo from './Logo';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-paper px-4">
      <Logo size={34} />
      <div className="mt-8 h-px w-24 overflow-hidden bg-hairline">
        <div className="h-full w-1/2 bg-ink animate-loading-bar" />
      </div>
    </div>
  );
}
