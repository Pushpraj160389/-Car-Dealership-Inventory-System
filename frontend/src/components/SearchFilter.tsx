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
  const [showAdvanced, setShowAdvanced] = useState(false);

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
    <form onSubmit={handleSubmit} className="bg-white border border-onyx-100/70 rounded-2xl p-6 shadow-md shadow-onyx-200/20 backdrop-blur-sm transition-all duration-300">
      {/* Primary Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-5 relative">
          <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Make</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-onyx-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              value={filters.make}
              onChange={(e) => update('make', e.target.value)}
              className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 pl-10 pr-4 py-3 text-sm text-onyx-900 placeholder:text-onyx-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
              placeholder="e.g. Porsche, Tesla"
            />
          </div>
        </div>

        <div className="md:col-span-4 relative">
          <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Model</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-onyx-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <input
              value={filters.model}
              onChange={(e) => update('model', e.target.value)}
              className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 pl-10 pr-4 py-3 text-sm text-onyx-900 placeholder:text-onyx-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
              placeholder="e.g. 911, Model S"
            />
          </div>
        </div>

        <div className="md:col-span-3 flex gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-4 py-3 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
              showAdvanced 
                ? 'bg-onyx-950 border-onyx-950 text-white shadow-md' 
                : 'bg-white border-onyx-200 text-onyx-700 hover:border-onyx-300 hover:bg-onyx-50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            <span className="hidden sm:inline">Filters</span>
          </button>

          <button
            type="submit"
            className="flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white text-xs font-extrabold tracking-wider uppercase shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Search
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-3 rounded-xl bg-onyx-100 hover:bg-onyx-200/85 text-onyx-700 text-xs font-bold active:scale-[0.98] transition-all duration-200"
            title="Reset All Filters"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Advanced Collapsible Section */}
      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 mt-5 border-t border-onyx-100/60 animate-fadeIn origin-top">
          <div className="relative">
            <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Category</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-onyx-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <input
                value={filters.category}
                onChange={(e) => update('category', e.target.value)}
                className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 pl-10 pr-4 py-3 text-sm text-onyx-900 placeholder:text-onyx-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
                placeholder="e.g. Sedan, SUV, Coupe"
              />
            </div>
          </div>

          <div className="relative">
            <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Min Price ($)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-onyx-400 font-extrabold text-sm">
                $
              </div>
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => update('minPrice', e.target.value)}
                className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 pl-8 pr-4 py-3 text-sm text-onyx-900 placeholder:text-onyx-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
                placeholder="Min"
              />
            </div>
          </div>

          <div className="relative">
            <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Max Price ($)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-onyx-400 font-extrabold text-sm">
                $
              </div>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => update('maxPrice', e.target.value)}
                className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 pl-8 pr-4 py-3 text-sm text-onyx-900 placeholder:text-onyx-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
                placeholder="Max"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
