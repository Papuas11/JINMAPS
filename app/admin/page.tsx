'use client';

import CompanyForm from '@/components/CompanyForm';
import { createClient } from '@/lib/supabase/client';
import { Company, CompanyInput } from '@/lib/types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [editing, setEditing] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setCompanies((data as Company[]) ?? []);
      setError(null);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadCompanies();
  }, [loadCompanies]);

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  const createCompany = async (payload: CompanyInput) => {
    const { error: createError } = await supabase.from('companies').insert({
      ...payload,
      status: 'approved',
      source_type: 'admin'
    });

    if (createError) throw new Error(createError.message);
    await loadCompanies();
  };

  const updateCompany = async (payload: CompanyInput) => {
    if (!editing) return;

    const { error: updateError } = await supabase
      .from('companies')
      .update(payload)
      .eq('id', editing.id);

    if (updateError) throw new Error(updateError.message);
    setEditing(null);
    await loadCompanies();
  };

  const deleteCompany = async (id: string) => {
    const confirmed = window.confirm('Delete this company?');
    if (!confirmed) return;

    const { error: deleteError } = await supabase.from('companies').delete().eq('id', id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    await loadCompanies();
  };

  const moderate = async (id: string, status: 'approved' | 'rejected') => {
    const { error: moderateError } = await supabase
      .from('companies')
      .update({ status })
      .eq('id', id);

    if (moderateError) {
      setError(moderateError.message);
      return;
    }

    await loadCompanies();
  };

  const pending = companies.filter((company) => company.status === 'pending');

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-soft">
          <div>
            <h1 className="text-2xl font-semibold">Admin Panel</h1>
            <p className="text-sm text-slate-500">Manage companies and moderation queue.</p>
          </div>
          <button onClick={signOut} className="rounded-xl border border-slate-200 px-4 py-2 text-sm">
            Logout
          </button>
        </header>

        {error ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}

        <section>
          <CompanyForm title="Create company" submitLabel="Create" onSubmit={createCompany} />
        </section>

        {editing ? (
          <section>
            <CompanyForm
              title={`Edit: ${editing.name}`}
              submitLabel="Update"
              initial={editing}
              onSubmit={updateCompany}
              onCancel={() => setEditing(null)}
            />
          </section>
        ) : null}

        <section className="rounded-2xl bg-white p-4 shadow-soft">
          <h2 className="mb-3 text-lg font-semibold">Pending Submissions</h2>
          {pending.length === 0 ? (
            <p className="text-sm text-slate-500">No pending submissions right now.</p>
          ) : (
            <div className="space-y-2">
              {pending.map((company) => (
                <div
                  key={company.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3"
                >
                  <div>
                    <p className="font-medium">{company.name}</p>
                    <p className="text-xs text-slate-500">{company.category}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => moderate(company.id, 'approved')}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => moderate(company.id, 'rejected')}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-soft">
          <h2 className="mb-3 text-lg font-semibold">All Companies</h2>
          {loading ? <p className="text-sm text-slate-500">Loading...</p> : null}
          {!loading && companies.length === 0 ? (
            <p className="text-sm text-slate-500">No companies found.</p>
          ) : (
            <div className="grid gap-2">
              {companies.map((company) => (
                <div
                  key={company.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3"
                >
                  <div>
                    <p className="font-medium">{company.name}</p>
                    <p className="text-xs text-slate-500">
                      {company.category} · {company.status} · {company.source_type}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditing(company)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteCompany(company.id)}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs text-rose-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
