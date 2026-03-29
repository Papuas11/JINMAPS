'use client';

import { useState } from 'react';
import { CompanyInput } from '@/lib/types';

type Props = {
  title: string;
  submitLabel: string;
  initial?: Partial<CompanyInput>;
  onSubmit: (payload: CompanyInput) => Promise<void>;
  onCancel?: () => void;
};

const empty: CompanyInput = {
  name: '',
  category: '',
  phone: '',
  address: '',
  latitude: 0.4244,
  longitude: 33.2042
};

export default function CompanyForm({
  title,
  submitLabel,
  initial,
  onSubmit,
  onCancel
}: Props) {
  const [form, setForm] = useState<CompanyInput>({ ...empty, ...initial });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof CompanyInput, value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: key === 'latitude' || key === 'longitude' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      await onSubmit(form);
      setMessage('Saved successfully.');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl bg-white p-4 shadow-soft">
      <h3 className="text-lg font-semibold">{title}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          ['name', 'Name'],
          ['category', 'Category'],
          ['phone', 'Phone'],
          ['address', 'Address'],
          ['latitude', 'Latitude'],
          ['longitude', 'Longitude']
        ].map(([key, label]) => (
          <label key={key} className="text-sm">
            <span className="mb-1 block text-slate-700">{label}</span>
            <input
              required={key === 'name' || key === 'category' || key === 'latitude' || key === 'longitude'}
              type={key === 'latitude' || key === 'longitude' ? 'number' : 'text'}
              step={key === 'latitude' || key === 'longitude' ? 'any' : undefined}
              value={String(form[key as keyof CompanyInput] ?? '')}
              onChange={(e) => update(key as keyof CompanyInput, e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none transition focus:border-accent"
            />
          </label>
        ))}
      </div>
      {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <div className="flex gap-2">
        <button
          disabled={loading}
          type="submit"
          className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {loading ? 'Saving...' : submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
