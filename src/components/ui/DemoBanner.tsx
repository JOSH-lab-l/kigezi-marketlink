import Link from 'next/link';

interface DemoBannerProps {
  source: 'supabase' | 'demo';
  context?: string;
}

export function DemoBanner({ source, context }: DemoBannerProps) {
  if (source !== 'demo') return null;

  return (
    <div className="border-b border-gold/40 bg-cream px-4 py-2.5 text-center text-xs text-ink sm:text-sm">
      <span className="font-semibold text-raspberry">Demonstration Preview Mode.</span>{' '}
      {context ||
        'Displaying clearly labelled sample catalog records because Supabase environment variables are not connected yet.'}{' '}
      <Link href="/about#setup" className="font-medium text-raspberry underline underline-offset-4 hover:text-raspberry-deep">
        Setup guide
      </Link>
    </div>
  );
}
