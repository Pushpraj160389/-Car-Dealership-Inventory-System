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
  const outOfStock = vehicle.quantity === 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-lg text-slate-800">
            {vehicle.make} {vehicle.model}
          </h3>
          <span className="inline-block mt-1 text-xs font-medium text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
            {vehicle.category}
          </span>
        </div>
        <span className="text-lg font-bold text-slate-900">{currency.format(vehicle.price)}</span>
      </div>

      <div className="text-sm text-slate-500">
        {outOfStock ? (
          <span className="text-red-500 font-medium">Out of stock</span>
        ) : (
          <span>{vehicle.quantity} in stock</span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-2">
        <button
          onClick={() => onPurchase(vehicle.id)}
          disabled={outOfStock}
          className="flex-1 px-3 py-2 rounded-md bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition"
        >
          {outOfStock ? 'Unavailable' : 'Purchase'}
        </button>

        {isAdmin && (
          <>
            <button
              onClick={() => onEdit(vehicle)}
              className="px-3 py-2 rounded-md bg-slate-100 text-slate-700 text-sm hover:bg-slate-200 transition"
            >
              Edit
            </button>
            <button
              onClick={() => onRestock(vehicle.id)}
              className="px-3 py-2 rounded-md bg-slate-100 text-slate-700 text-sm hover:bg-slate-200 transition"
            >
              Restock
            </button>
            <button
              onClick={() => onDelete(vehicle.id)}
              className="px-3 py-2 rounded-md bg-red-50 text-red-600 text-sm hover:bg-red-100 transition"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
