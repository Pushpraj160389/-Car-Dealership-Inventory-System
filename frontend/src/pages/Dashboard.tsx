import { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Vehicle, VehicleInput } from '../types';
import { VehicleCard } from '../components/VehicleCard';
import { SearchFilter, FilterValues } from '../components/SearchFilter';
import { VehicleForm } from '../components/VehicleForm';
import { PurchaseHistoryModal } from '../components/PurchaseHistoryModal';

export function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get<Vehicle[]>('/vehicles');
      setVehicles(res.data);
    } catch {
      setError('Could not load vehicles. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  async function handleSearch(filters: FilterValues) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filters.make) params.set('make', filters.make);
      if (filters.model) params.set('model', filters.model);
      if (filters.category) params.set('category', filters.category);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);

      const res = await apiClient.get<Vehicle[]>(`/vehicles/search?${params.toString()}`);
      setVehicles(res.data);
    } catch {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handlePurchase(id: string) {
    try {
      await apiClient.post(`/vehicles/${id}/purchase`, { amount: 1 });
      loadVehicles();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Purchase failed.');
    }
  }

  async function handleRestock(id: string) {
    try {
      await apiClient.post(`/vehicles/${id}/restock`, { amount: 5 });
      loadVehicles();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Restock failed.');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this vehicle from inventory?')) return;
    try {
      await apiClient.delete(`/vehicles/${id}`);
      loadVehicles();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Delete failed.');
    }
  }

  async function handleFormSubmit(input: VehicleInput, imageFile?: File | null) {
    const formData = new FormData();
    formData.append('make', input.make);
    formData.append('model', input.model);
    formData.append('category', input.category);
    formData.append('price', String(input.price));
    formData.append('quantity', String(input.quantity));
    if (imageFile) {
      formData.append('image', imageFile);
    }

    if (editingVehicle) {
      await apiClient.put(`/vehicles/${editingVehicle.id}`, formData);
    } else {
      await apiClient.post('/vehicles', formData);
    }
    setFormOpen(false);
    setEditingVehicle(null);
    loadVehicles();
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-onyx-950 tracking-tight font-display">
            Showroom Inventory
          </h1>
          <p className="text-xs font-bold text-onyx-400 uppercase tracking-wider mt-1.5">
            Manage and browse available premium vehicles
          </p>
        </div>
        <div>
          {isAdmin ? (
            <button
              onClick={() => {
                setEditingVehicle(null);
                setFormOpen(true);
              }}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white text-xs font-extrabold tracking-wider uppercase shadow-lg shadow-brand-500/10 hover:shadow-brand-500/20 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Add Vehicle
            </button>
          ) : (
            <button
              onClick={() => setHistoryOpen(true)}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white border border-onyx-200/80 hover:bg-onyx-50 text-onyx-700 text-xs font-extrabold tracking-wider uppercase shadow-sm active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 text-onyx-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              Purchase History
            </button>
          )}
        </div>
      </div>

      {/* Filter Section */}
      <div className="mb-8">
        <SearchFilter onSearch={handleSearch} onReset={loadVehicles} />
      </div>

      {error && (
        <div className="mb-6 flex gap-3 items-center p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold animate-shake">
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Loading (Skeleton Cards) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-2xl border border-onyx-100/60 p-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="h-40 w-full bg-onyx-100/60 rounded-xl animate-pulse" />
                <div className="flex justify-between items-start">
                  <div className="space-y-2.5 flex-1">
                    <div className="h-4 w-16 bg-onyx-100/60 rounded-md animate-pulse" />
                    <div className="h-6 w-3/4 bg-onyx-100/60 rounded-md animate-pulse" />
                  </div>
                  <div className="h-6 w-20 bg-onyx-100/60 rounded-md animate-pulse" />
                </div>
                <div className="h-5 w-24 bg-onyx-100/60 rounded-md animate-pulse" />
              </div>
              <div className="h-11 w-full bg-onyx-100/60 rounded-xl animate-pulse" />
            </div>
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        /* Styled Empty State */
        <div className="bg-white border border-onyx-100/60 rounded-3xl p-12 text-center max-w-xl mx-auto shadow-sm my-10 flex flex-col items-center">
          <div className="h-16 w-16 bg-onyx-50 rounded-2xl flex items-center justify-center text-onyx-400 mb-5 border border-onyx-100/50">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
              <circle cx="7" cy="17" r="2" />
              <circle cx="17" cy="17" r="2" />
            </svg>
          </div>
          <h3 className="text-lg font-extrabold text-onyx-950 font-display tracking-tight">No Vehicles Match Your Search</h3>
          <p className="text-sm text-onyx-500 mt-2 max-w-md">
            We couldn't find any vehicles fitting those details. Try adjusting your search filters or reset to see the entire collection.
          </p>
          <button
            onClick={loadVehicles}
            className="mt-6 px-5 py-2.5 rounded-xl bg-onyx-950 hover:bg-onyx-800 text-white text-xs font-extrabold uppercase tracking-wider transition-all duration-200 active:scale-95 shadow-sm"
          >
            Reset Search
          </button>
        </div>
      ) : (
        /* Vehicles Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              isAdmin={isAdmin}
              onPurchase={handlePurchase}
              onRestock={handleRestock}
              onDelete={handleDelete}
              onEdit={(v) => {
                setEditingVehicle(v);
                setFormOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <VehicleForm
          initial={editingVehicle}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingVehicle(null);
          }}
        />
      )}

      {historyOpen && (
        <PurchaseHistoryModal
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </div>
  );
}
