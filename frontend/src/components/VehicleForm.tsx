import { useState } from 'react';
import { Vehicle, VehicleInput } from '../types';

interface Props {
  initial?: Vehicle | null;
  onSubmit: (input: VehicleInput, imageFile?: File | null) => Promise<void>;
  onCancel: () => void;
}

export function VehicleForm({ initial, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<VehicleInput>({
    make: initial?.make ?? '',
    model: initial?.model ?? '',
    category: initial?.category ?? '',
    price: initial?.price ?? 0,
    quantity: initial?.quantity ?? 0,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(initial?.image_url ?? null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof VehicleInput>(field: K, value: VehicleInput[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }

    setError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(form, imageFile);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-onyx-950/75 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-white rounded-3xl shadow-2xl border border-onyx-100/80 w-full max-w-md overflow-hidden transform scale-100 transition-all">
        {/* Header */}
        <div className="bg-onyx-50/50 px-6 py-5 border-b border-onyx-100/60 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-onyx-950 tracking-tight font-display">
            {initial ? 'Edit Vehicle Details' : 'Add New Vehicle'}
          </h2>
          <button
            onClick={onCancel}
            type="button"
            className="p-1.5 text-onyx-400 hover:text-onyx-700 hover:bg-onyx-100/70 rounded-full transition-all"
            aria-label="Close form"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-5">
          <div>
            <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Make</label>
            <input
              required
              value={form.make}
              onChange={(e) => update('make', e.target.value)}
              className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 px-4 py-3 text-sm text-onyx-900 placeholder:text-onyx-450 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
              placeholder="e.g. Porsche"
            />
          </div>

          <div>
            <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Model</label>
            <input
              required
              value={form.model}
              onChange={(e) => update('model', e.target.value)}
              className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 px-4 py-3 text-sm text-onyx-900 placeholder:text-onyx-450 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
              placeholder="e.g. 911 GT3"
            />
          </div>

          <div>
            <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Category</label>
            <input
              required
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
              className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 px-4 py-3 text-sm text-onyx-900 placeholder:text-onyx-450 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
              placeholder="e.g. Coupe, SUV, Sedan"
            />
          </div>

          <div>
            <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Car Image</label>
            <div className="space-y-3">
              {imagePreview && (
                <div className="relative h-36 w-full rounded-xl overflow-hidden border border-onyx-200/80 bg-onyx-50">
                  <img
                    src={imagePreview}
                    alt="Vehicle preview"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
                className="w-full text-sm text-onyx-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:uppercase file:tracking-wider file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 file:cursor-pointer file:transition-colors"
              />
              <p className="text-[11px] text-onyx-400 font-medium">JPG, PNG, WEBP or GIF — max 5 MB</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Price ($)</label>
              <input
                required
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => update('price', Number(e.target.value))}
                className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 px-4 py-3 text-sm text-onyx-900 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-extrabold text-onyx-500 uppercase tracking-widest block mb-2 ml-0.5">Quantity</label>
              <input
                required
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) => update('quantity', Number(e.target.value))}
                className="w-full rounded-xl border border-onyx-200/80 bg-onyx-50/30 px-4 py-3 text-sm text-onyx-900 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
              />
            </div>
          </div>

          {error && (
            <div className="flex gap-2.5 items-start p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold animate-shake">
              <svg className="w-4.5 h-4.5 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-3 rounded-xl bg-onyx-100 hover:bg-onyx-200/80 text-onyx-700 text-sm font-bold transition-all duration-200 active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-extrabold text-sm shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4.5 w-4.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Saving...
                </>
              ) : (
                'Save Vehicle'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
