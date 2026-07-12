import { Vehicle } from '../types';

interface Props {
  vehicle: Vehicle;
  isAdmin: boolean;
  onPurchase: (id: string) => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (id: string) => void;
  onRestock: (id: string) => void;
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export function VehicleCard({ vehicle, isAdmin, onPurchase, onEdit, onDelete, onRestock }: Props) {
  const quantity = vehicle.quantity;
  const outOfStock = quantity === 0;
  const lowStock = quantity > 0 && quantity <= 2;

  // Premium automotive-focused background gradient depending on category
  const getCategoryColor = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'sports':
      case 'sport':
      case 'coupe':
        return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'suv':
        return 'bg-amber-50 text-amber-800 border-amber-100';
      case 'sedan':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'electric':
      case 'hybrid':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      default:
        return 'bg-onyx-50 text-onyx-700 border-onyx-200/60';
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-onyx-100/80 p-5 flex flex-col justify-between hover:shadow-2xl hover:shadow-onyx-200/50 hover:-translate-y-1.5 hover:border-onyx-200/60 transition-all duration-300">
      <div>
        {/* Car Image */}
        <div className="relative h-40 w-full bg-gradient-to-b from-onyx-50/50 to-onyx-100/30 rounded-xl flex items-center justify-center overflow-hidden mb-4.5 border border-onyx-100/40 group-hover:from-brand-50/20 group-hover:to-brand-50/5 transition-all duration-300">
          {vehicle.image_url ? (
            <img
              src={vehicle.image_url}
              alt={`${vehicle.make} ${vehicle.model}`}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <>
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
              <svg className="w-32 h-32 text-onyx-300/80 group-hover:text-brand-500/20 group-hover:scale-[1.06] transition-all duration-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path strokeLinecap="round" d="M10 72 h80" strokeWidth="0.8" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 66 h6 M18 66 L25 58 M25 58 L32 46 h22 L64 58 M64 58 h18 L86 63 c2 .5 2 3 0 3.5 L82 68 M82 68 H16 M18 66 c-2 0-3-1-3-3 v-2 c0-2.5 1.5-4 4-4 h2" />
                <path strokeLinecap="round" d="M34 47.5 L46 58 h14" />
                <circle cx="28" cy="67" r="7" fill="white" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="28" cy="67" r="3.5" fill="currentColor" />
                <circle cx="68" cy="67" r="7" fill="white" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="68" cy="67" r="3.5" fill="currentColor" />
                <path d="M5 45 h6 M2 53 h9 M4 60 h4" strokeWidth="0.8" strokeLinecap="round" className="opacity-0 group-hover:opacity-40 transition-opacity duration-300" />
              </svg>
            </>
          )}
          <span className="absolute top-2.5 left-2.5 text-[8.5px] font-extrabold uppercase tracking-widest text-onyx-400 bg-white border border-onyx-100/70 px-2 py-0.5 rounded-md shadow-sm">
            AutoLot Certified
          </span>
        </div>

        {/* Info */}
        <div className="flex items-start justify-between gap-2.5 mb-3.5">
          <div className="space-y-1">
            <span className={`inline-block text-[9.5px] font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wider border ${getCategoryColor(vehicle.category)}`}>
              {vehicle.category}
            </span>
            <h3 className="font-extrabold text-base text-onyx-900 tracking-tight leading-snug group-hover:text-brand-500 transition-colors duration-200">
              {vehicle.make} {vehicle.model}
            </h3>
          </div>
          <span className="text-xl font-black text-onyx-950 font-display tracking-tight shrink-0">
            {currency.format(vehicle.price)}
          </span>
        </div>

        {/* Stock Badge */}
        <div className="mb-5">
          {outOfStock ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-100">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping" />
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 absolute" />
              Out of stock
            </span>
          ) : lowStock ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/60">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
              Only {quantity} left!
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {quantity} in stock
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => onPurchase(vehicle.id)}
          disabled={outOfStock}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-extrabold text-xs tracking-wider uppercase transition-all duration-200 shadow-md shadow-brand-500/10 hover:shadow-brand-500/25 active:scale-[0.98] disabled:from-onyx-100 disabled:to-onyx-100 disabled:text-onyx-400 disabled:border-onyx-200/50 disabled:shadow-none"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
          {outOfStock ? 'Unavailable' : 'Purchase Vehicle'}
        </button>

        {isAdmin && (
          <div className="border-t border-onyx-100/60 pt-3 flex items-center justify-between gap-2.5">
            <button
              onClick={() => onEdit(vehicle)}
              className="flex-1 py-2 rounded-xl border border-onyx-200/60 bg-white hover:bg-onyx-50 text-onyx-700 hover:text-onyx-900 text-xs font-bold transition-all duration-150 flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
            >
              <svg className="w-3.5 h-3.5 text-onyx-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Edit
            </button>
            <button
              onClick={() => onRestock(vehicle.id)}
              className="flex-1 py-2 rounded-xl border border-onyx-200/60 bg-white hover:border-brand-200 hover:bg-brand-50/10 text-onyx-700 hover:text-brand-600 text-xs font-bold transition-all duration-150 flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
            >
              <svg className="w-3.5 h-3.5 text-onyx-500 group-hover:text-brand-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Restock
            </button>
            <button
              onClick={() => onDelete(vehicle.id)}
              className="px-3 py-2 rounded-xl border border-transparent hover:border-rose-200 bg-onyx-50/40 hover:bg-rose-50 text-onyx-400 hover:text-rose-600 transition-all duration-150 flex items-center justify-center active:scale-95"
              title="Delete Vehicle"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
