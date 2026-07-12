import { useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import { Purchase } from '../types';

interface Props {
  onClose: () => void;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function PurchaseHistoryModal({ onClose }: Props) {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchPurchases() {
      try {
        const res = await apiClient.get<Purchase[]>('/vehicles/purchases');
        setPurchases(res.data);
      } catch {
        setError('Failed to load purchase history.');
      } finally {
        setLoading(false);
      }
    }
    fetchPurchases();
  }, []);

  const totalSpent = purchases.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const totalItems = purchases.reduce((sum, p) => sum + p.quantity, 0);

  // Close modal when pressing Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-end z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl relative animate-slide-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Purchase History</h2>
            <p className="text-xs text-slate-500 mt-1">Review all your previous acquisitions</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
            aria-label="Close panel"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Aggregated Stats Overview */}
        {!loading && !error && purchases.length > 0 && (
          <div className="mx-6 mt-6 p-4 rounded-xl bg-gradient-to-br from-brand-50 to-brand-100/50 border border-brand-100 flex items-center justify-around text-center">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold block">Total Purchased</span>
              <span className="text-2xl font-black text-brand-700 mt-0.5 block">{totalItems}</span>
            </div>
            <div className="w-[1px] h-8 bg-slate-200" />
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold block">Total Investment</span>
              <span className="text-2xl font-black text-slate-800 mt-0.5 block">{currencyFormatter.format(totalSpent)}</span>
            </div>
          </div>
        )}

        {/* Purchase List Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <span className="animate-spin h-8 w-8 border-3 border-brand-600 border-t-transparent rounded-full" />
              <p className="text-sm text-slate-500 font-medium">Retrieving purchase ledger...</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-lg bg-red-50 border border-red-100 text-center">
              <p className="text-sm text-red-600 font-medium">{error}</p>
            </div>
          ) : purchases.length === 0 ? (
            <div className="text-center py-24 px-4">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-slate-800">No purchases found</h3>
              <p className="text-xs text-slate-500 mt-1.5 max-w-[240px] mx-auto leading-relaxed">
                You haven't bought any vehicles yet. Explore the inventory and click Purchase to buy a vehicle!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {purchases.map((purchase) => (
                <div 
                  key={purchase.id} 
                  className="group relative bg-white border border-slate-200/80 rounded-xl p-4 hover:border-brand-300 hover:shadow-md hover:shadow-brand-50/20 transition-all duration-200"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm group-hover:text-brand-600 transition-colors">
                        {purchase.make} {purchase.model}
                      </h4>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        {new Date(purchase.created_at).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-black text-slate-900 block">
                        {currencyFormatter.format(purchase.price * purchase.quantity)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex justify-between items-center text-xs text-slate-500 border-t border-slate-100 pt-2.5">
                    <span className="font-medium text-slate-600">Qty: {purchase.quantity}</span>
                    <span className="text-slate-400">
                      Unit: {currencyFormatter.format(purchase.price)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
