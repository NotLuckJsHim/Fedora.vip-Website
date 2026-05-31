import { Link } from 'react-router-dom';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';

export default function DashboardPage() {
  return (
    <PageShell>
      <section className="pt-28 pb-20 sm:pt-36">
        <div className="container-main max-w-xl">
          <PageHeader
            eyebrow="Customer area"
            eyebrowIcon={<Icons.Shield size={14} className="text-brand" />}
            title="Dashboard"
            description="Sign in to view your licenses, connect keys, and download your products."
            align="center"
            className="mx-auto text-center"
          />

          <div className="card p-8 text-center">
            <span className="icon-box-lg mx-auto">
              <Icons.Code size={26} />
            </span>
            <p className="mt-5 text-sm text-zinc-400">
              Account login and key management will live here. Purchase on the store first — your
              license shows up after checkout.
            </p>
            <Link to="/store" className="btn-primary mt-6 inline-flex">
              <Icons.Shop size={18} />
              Go to store
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
