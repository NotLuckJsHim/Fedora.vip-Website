import { Link } from 'react-router-dom';
import { Icons } from '../components/Icons';
import { PageShell } from '../components/ui/PageShell';

export default function NotFoundPage() {
  return (
    <PageShell>
      <section className="flex min-h-[70vh] flex-col items-center justify-center px-6 pt-24 text-center">
        <span className="icon-box-lg">
          <Icons.Home size={28} />
        </span>
        <h1 className="mt-6 font-display text-3xl font-bold text-zinc-50">Page not found</h1>
        <p className="mt-3 max-w-sm text-sm text-zinc-500">
          This page does not exist on Fedora.vip.
        </p>
        <Link to="/" className="btn-primary mt-8">
          <Icons.Home size={18} />
          Back home
        </Link>
      </section>
    </PageShell>
  );
}
