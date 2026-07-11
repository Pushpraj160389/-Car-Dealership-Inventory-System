import { useState } from 'react';

export interface FilterValues {
  make: string;
  model: string;
  category: string;
  minPrice: string;
  maxPrice: string;
}

interface Props {
  onSearch: (filters: FilterValues) => void;
  onReset: () => void;
}

const EMPTY: FilterValues = { make: '', model: '', category: '', minPrice: '', maxPrice: '' };

export function SearchFilter({ onSearch, onReset }: Props) {
  const [filters, setFilters] = useState<FilterValues>(EMPTY);

  function update(field: keyof FilterValues, value: string) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleReset() {
    setFilters(EMPTY);
    onReset();
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
      <div className="col-span-1">
        <label className="text-xs font-medium text-slate-500">Make</label>
        <input
          value={filters.make}
          onChange={(e) => update('make', e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          placeholder="Toyota"
        />
      </div>
      <div className="col-span-1">
        <label className="text-xs font-medium text-slate-500">Model</label>
        <input
          value={filters.model}
          onChange={(e) => update('model', e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          placeholder="Corolla"
        />
      </div>
      <div className="col-span-1">
        <label className="text-xs font-medium text-slate-500">Category</label>
        <input
          value={filters.category}
          onChange={(e) => update('category', e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          placeholder="Sedan"
        />
      </div>
      <div className="col-span-1">
        <label className="text-xs font-medium text-slate-500">Min Price</label>
        <input
          type="number"
          value={filters.minPrice}
          onChange={(e) => update('minPrice', e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <div className="col-span-1">
        <label className="text-xs font-medium text-slate-500">Max Price</label>
        <input
          type="number"
          value={filters.maxPrice}
          onChange={(e) => update('maxPrice', e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <div className="col-span-2 md:col-span-1 flex gap-2">
        <button type="submit" className="flex-1 px-3 py-1.5 rounded-md bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition">
          Search
        </button>
        <button type="button" onClick={handleReset} className="px-3 py-1.5 rounded-md bg-slate-100 text-slate-700 text-sm hover:bg-slate-200 transition">
          Reset
        </button>
      </div>
    </form>
  );
}
