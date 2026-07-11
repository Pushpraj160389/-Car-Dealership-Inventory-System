import { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Vehicle, VehicleInput } from '../types';
import { VehicleCard } from '../components/VehicleCard';
import { SearchFilter, FilterValues } from '../components/SearchFilter';
import { VehicleForm } from '../components/VehicleForm';

export function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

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

  async function handleFormSubmit(input: VehicleInput) {
    if (editingVehicle) {
      await apiClient.put(`/vehicles/${editingVehicle.id}`, input);
    } else {
      await apiClient.post('/vehicles', input);
    }
    setFormOpen(false);
    setEditingVehicle(null);
    loadVehicles();
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inventory</h1>
          <p className="text-sm text-slate-500">Browse available vehicles across our lot.</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              setEditingVehicle(null);
              setFormOpen(true);
            }}
            className="px-4 py-2 rounded-md bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition"
          >
            + Add Vehicle
          </button>
        )}
      </div>

      <div className="mb-6">
        <SearchFilter onSearch={handleSearch} onReset={loadVehicles} />
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      {loading ? (
        <p className="text-slate-500">Loading vehicles...</p>
      ) : vehicles.length === 0 ? (
        <p className="text-slate-500">No vehicles match your search.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
    </div>
  );
}
