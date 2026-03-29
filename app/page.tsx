'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState } from 'react';
import CompanyForm from '@/components/CompanyForm';
import { createClient } from '@/lib/supabase/client';
import { Company, CompanyInput } from '@/lib/types';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

export default function Home() {
  const supabase = useMemo(() => createClient(), []);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selected, setSelected] = useState<Company | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCompanies(data as Company[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadCompanies();
  }, [loadCompanies]);

  const categories = useMemo(
    () => ['all', ...new Set(companies.map((company) => company.category))],
    [companies]
  );

  const filtered = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch = company.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'all' || company.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [companies, search, category]);

  const handleUserSubmission = async (payload: CompanyInput) => {
    const { error } = await supabase.from('companies').insert({
      ...payload,
      status: 'pending',
      source_type: 'user'
    });

    if (error) {
      throw new Error(error.message);
    }

    setFeedback('Your place was submitted and is now pending review.');
    setShowAdd(false);
  };

  return (
    <main className="h-screen p-4 md:p-6">
      <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
        <aside className="flex h-full flex-col gap-4 rounded-2xl bg-white p-4 shadow-soft">
          <div>
            <h1 className="text-2xl font-semibold">JINJA MAPS</h1>
            <p className="text-sm text-slate-500">Business map for Jinja, Uganda.</p>
          </div>

          <div className="space-y-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-accent"
            >
              {categories.map((value) => (
                <option key={value} value={value}>
                  {value === 'all' ? 'All categories' : value}
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowAdd((prev) => !prev)}
              className="w-full rounded-xl bg-accent px-3 py-2 text-sm font-medium text-white"
            >
              {showAdd ? 'Close Form' : 'Add Place'}
            </button>
          </div>

          {feedback ? <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{feedback}</p> : null}

          {showAdd ? (
            <CompanyForm
              title="Submit a place"
              submitLabel="Submit"
              onSubmit={handleUserSubmission}
            />
          ) : null}

          <div className="min-h-0 flex-1 overflow-y-auto">
            {loading ? <p className="text-sm text-slate-500">Loading companies...</p> : null}
            {!loading && filtered.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                No approved companies match your search.
              </p>
            ) : null}
            <div className="space-y-2 pb-4">
              {filtered.map((company) => (
                <button
                  key={company.id}
                  onClick={() => setSelected(company)}
                  className="w-full rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition hover:border-accent"
                >
                  <p className="font-medium">{company.name}</p>
                  <p className="text-xs text-slate-600">{company.category}</p>
                  {company.address ? <p className="text-xs text-slate-500">{company.address}</p> : null}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="h-full overflow-hidden rounded-2xl bg-white p-2 shadow-soft">
          <MapView companies={filtered} selected={selected} />
        </section>
      </div>
    </main>
  );
}
