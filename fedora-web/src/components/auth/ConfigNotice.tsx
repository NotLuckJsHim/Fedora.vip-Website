import { Link } from 'react-router-dom';
import { Icons } from '../Icons';

export function ConfigNotice() {
  return (
    <div className="card mx-auto max-w-lg border-amber-500/25 bg-amber-500/5 p-8 text-center">
      <span className="icon-box-lg mx-auto text-amber-400">
        <Icons.Shield size={26} />
      </span>
      <h2 className="mt-5 font-display text-lg font-semibold text-zinc-100">Dashboard setup required</h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-500">
        Fedora uses the same Supabase project as Unique. Run{' '}
        <code className="text-zinc-400">supabase/fedora_on_unique.sql</code> in the SQL editor, enable
        email auth, and add <code className="text-brand">fedora.vip</code> to Auth redirect URLs.
      </p>
      <Link to="/store" className="btn-primary mt-6 inline-flex gap-2">
        <Icons.Shop size={18} />
        Browse store
      </Link>
    </div>
  );
}
