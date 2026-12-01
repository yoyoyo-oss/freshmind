import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-card border border-line bg-white p-8 text-center shadow-soft">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-2xl">🔍</div>
      <h1 className="text-xl font-semibold">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-sm text-muted">The page or recipe you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/dashboard" className="mt-6 inline-flex h-11 items-center rounded-btn bg-brand px-5 text-sm font-medium text-white hover:bg-brand-dark">Back to Overview</Link>
    </div>
  );
}
