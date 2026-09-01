import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../components/Icons';
import { StoreProductCard, type ProductStatus } from '../components/store/StoreProductCard';
import { PageShell } from '../components/ui/PageShell';
import { PRODUCTS, type Product } from '../types';
import { DISCORD_URL } from '../lib/config';

type Category = 'all' | 'scripts';
type PriceFilter = 'all' | 'under-10' | 'under-20' | 'under-50';
type StatusFilter = 'all' | ProductStatus;
type SortOption = 'default' | 'price-asc' | 'price-desc' | 'name';
type ViewMode = 'grid' | 'list';

const categories: { id: Category; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'scripts', label: 'Scripts' },
];

const priceFilters: { id: PriceFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'under-10', label: 'Under $10' },
  { id: 'under-20', label: 'Under $20' },
  { id: 'under-50', label: 'Under $50' },
];

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'updated', label: 'Updated' },
  { id: 'not-updated', label: 'Not Updated' },
  { id: 'out-of-stock', label: 'Out of Stock' },
];

const sortOptions: { id: SortOption; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'name', label: 'Name' },
];

function matchesPrice(product: Product, filter: PriceFilter) {
  if (filter === 'all') return true;
  if (filter === 'under-10') return product.price < 10;
  if (filter === 'under-20') return product.price < 20;
  return product.price < 50;
}

export default function StorePage() {
  const [category, setCategory] = useState<Category>('all');
  const [search, setSearch] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortOption>('default');
  const [view, setView] = useState<ViewMode>('grid');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    let list = PRODUCTS.filter((product) => {
      if (category === 'scripts' && product.id !== 'premium') return false;
      if (query && !product.name.toLowerCase().includes(query)) return false;
      if (!matchesPrice(product, priceFilter)) return false;
      if (statusFilter !== 'all' && statusFilter !== 'updated') return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

    return list;
  }, [category, search, priceFilter, statusFilter, sort]);

  const sectionLabel = category === 'all' ? 'Products' : 'Scripts';

  return (
    <PageShell>
      <section className="store-browse">
        <div className="container-main">
          <header className="store-browse__header">
            <h1 className="store-browse__title">
              Browse <span className="text-gradient-brand">Products</span>
            </h1>
            <p className="store-browse__count">
              {PRODUCTS.length} product{PRODUCTS.length === 1 ? '' : 's'} available
            </p>
          </header>

          <div className="store-browse__categories" role="tablist" aria-label="Product categories">
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={category === item.id}
                onClick={() => setCategory(item.id)}
                className={`store-browse__pill ${category === item.id ? 'store-browse__pill--active' : ''}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="store-browse__toolbar">
            <label className="store-browse__search">
              <Icons.Search size={16} className="store-browse__search-icon" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="store-browse__search-input"
              />
            </label>

            <div className="store-browse__toolbar-filters">
              <div className="store-browse__filter-groups">
                <div className="store-browse__filter-group">
                  <span className="store-browse__filter-label">Price</span>
                  {priceFilters.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPriceFilter(item.id)}
                      className={`store-browse__chip ${priceFilter === item.id ? 'store-browse__chip--active' : ''}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="store-browse__filter-group">
                  <span className="store-browse__filter-label">Status</span>
                  {statusFilters.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStatusFilter(item.id)}
                      className={[
                        'store-browse__chip',
                        item.id !== 'all' ? `store-browse__chip--${item.id}` : '',
                        statusFilter === item.id ? 'store-browse__chip--active' : '',
                      ].join(' ')}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="store-browse__controls">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="store-browse__select"
                aria-label="Sort products"
              >
                {sortOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>

              <div className="store-browse__view-toggle" aria-label="View mode">
                <button
                  type="button"
                  aria-pressed={view === 'grid'}
                  onClick={() => setView('grid')}
                  className={`store-browse__view-btn ${view === 'grid' ? 'store-browse__view-btn--active' : ''}`}
                >
                  <Icons.Grid size={16} />
                </button>
                <button
                  type="button"
                  aria-pressed={view === 'list'}
                  onClick={() => setView('list')}
                  className={`store-browse__view-btn ${view === 'list' ? 'store-browse__view-btn--active' : ''}`}
                >
                  <Icons.List size={16} />
                </button>
              </div>
            </div>
            </div>
          </div>

          <div className="store-browse__section-head">
            <h2 className="store-browse__section-title">{sectionLabel}</h2>
            <span className="store-browse__section-count">
              {filtered.length} product{filtered.length === 1 ? '' : 's'}
            </span>
          </div>

          {filtered.length > 0 ? (
            <div className={`store-browse__grid ${view === 'list' ? 'store-browse__grid--list' : ''}`}>
              {filtered.map((product, i) => (
                <StoreProductCard
                  key={product.id}
                  product={product}
                  status="updated"
                  layout={view}
                  index={i}
                />
              ))}
            </div>
          ) : (
            <p className="store-browse__empty">No products match your filters.</p>
          )}

          <div className="card mt-14 flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
            <span className="icon-box-lg shrink-0">
              <Icons.Message size={26} />
            </span>
            <div className="flex-grow">
              <p className="text-sm font-medium text-zinc-200">Need help?</p>
              <p className="mt-1 text-sm text-zinc-500">
                Join Discord — we will help you with setup and questions about Fedora Premium.
              </p>
            </div>
            <a href={DISCORD_URL} className="btn-secondary shrink-0">
              <Icons.Message size={16} />
              Open Discord
            </a>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-600">
            <Link to="/" className="text-brand hover:underline">
              ← Back to home
            </Link>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
