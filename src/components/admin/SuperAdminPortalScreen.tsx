import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../supabaseClient';
import {
  ShieldAlert,
  Lock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LogOut,
  Building2,
  Mail,
  Phone,
  Clock,
  KeyRound,
  Search,
} from 'lucide-react';

const SUPER_ADMIN_KEY =
  import.meta.env.VITE_SUPER_ADMIN_KEY || 'MERIDUKAN_ROOT_2026#99';

interface OwnerRow {
  id: number;
  owner_name: string;
  business_name: string;
  email: string;
  mobile: string;
  gst_number: string;
  address: string;
  is_verified: boolean;
  created_at: string;
}

export const SuperAdminPortalScreen: React.FC = () => {
  const { navigateTo } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const [owners, setOwners] = useState<OwnerRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('pending');
  const [search, setSearch] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const fetchOwners = useCallback(async () => {
    setLoading(true);
    setStatusMsg('');
    try {
      const { data, error } = await supabase
        .from('owner_profile')
        .select('id, owner_name, business_name, email, mobile, gst_number, address, is_verified, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        setStatusMsg(`Database error: ${error.message}`);
      } else if (data) {
        setOwners(data as OwnerRow[]);
      }
    } catch (err: any) {
      setStatusMsg(err?.message || 'Failed to load shop owners.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (unlocked) {
      fetchOwners();
    }
  }, [unlocked, fetchOwners]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockedUntil && Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      setAuthError(`Too many failed attempts. Try again in ${secs}s.`);
      return;
    }

    if (passcode === SUPER_ADMIN_KEY) {
      setUnlocked(true);
      setAuthError('');
      setPasscode('');
      setAttempts(0);
    } else {
      const next = attempts + 1;
      setAttempts(next);
      if (next >= 5) {
        setLockedUntil(Date.now() + 30_000);
        setAuthError('Access locked for 30 seconds due to failed attempts.');
      } else {
        setAuthError(`Invalid secret key (${next}/5).`);
      }
    }
  };

  const handleToggleApproval = async (owner: OwnerRow, approve: boolean) => {
    setUpdatingId(owner.id);
    setStatusMsg('');
    try {
      const { error } = await supabase
        .from('owner_profile')
        .update({ is_verified: approve })
        .eq('id', owner.id);

      if (error) {
        setStatusMsg(`Failed to update ${owner.business_name}: ${error.message}`);
      } else {
        setOwners((prev) =>
          prev.map((o) => (o.id === owner.id ? { ...o, is_verified: approve } : o))
        );
        setStatusMsg(
          approve
            ? `Approved "${owner.business_name}" (${owner.email}).`
            : `Revoked access for "${owner.business_name}" (${owner.email}).`
        );
      }
    } catch (err: any) {
      setStatusMsg(err?.message || 'Error updating owner status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExit = () => {
    setUnlocked(false);
    if (typeof window !== 'undefined') {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
    navigateTo('choice');
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 text-slate-100">
        <div className="max-w-md w-full mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold font-heading tracking-tight text-white">
                Restricted Access
              </h2>
              <p className="text-xs text-slate-400">
                Super Admin Authorization Required
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Secret Passkey
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter Super Admin key"
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-hidden focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Unlock Super Admin Portal</span>
            </button>
          </form>

          <button
            type="button"
            onClick={handleExit}
            className="w-full text-center text-xs text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
          >
            Return to App
          </button>
        </div>
      </div>
    );
  }

  const pendingCount = owners.filter((o) => !o.is_verified).length;
  const approvedCount = owners.filter((o) => o.is_verified).length;

  const filteredOwners = owners.filter((o) => {
    if (filter === 'pending' && o.is_verified) return false;
    if (filter === 'approved' && !o.is_verified) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        (o.business_name || '').toLowerCase().includes(q) ||
        (o.owner_name || '').toLowerCase().includes(q) ||
        (o.email || '').toLowerCase().includes(q) ||
        (o.mobile || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold font-heading text-white">
                Super Admin Portal
              </h1>
              <p className="text-xs text-slate-400">
                Approve or revoke shop owner accounts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchOwners}
              disabled={loading}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleExit}
              className="px-3 py-2 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto p-4 sm:p-6 space-y-6 flex-1">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Total Owners</p>
            <p className="text-2xl font-extrabold text-white mt-1">{owners.length}</p>
          </div>
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4">
            <p className="text-xs text-amber-400">Pending Approval</p>
            <p className="text-2xl font-extrabold text-amber-300 mt-1">{pendingCount}</p>
          </div>
          <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-4">
            <p className="text-xs text-emerald-400">Approved Shops</p>
            <p className="text-2xl font-extrabold text-emerald-300 mt-1">{approvedCount}</p>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex gap-2">
            {(['pending', 'approved', 'all'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer ${
                  filter === tab
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shop, owner or email..."
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
            />
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-200 text-xs font-medium">
            {statusMsg}
          </div>
        )}

        {/* Owners List */}
        <div className="space-y-3">
          {loading && owners.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              Loading shop owners...
            </div>
          ) : filteredOwners.length === 0 ? (
            <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 text-sm">
              No shop owners found in this view.
            </div>
          ) : (
            filteredOwners.map((owner) => (
              <div
                key={owner.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <h3 className="font-bold text-white text-base truncate">
                      {owner.business_name || 'Unnamed Shop'}
                    </h3>
                    {owner.is_verified ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        <CheckCircle2 className="w-3 h-3" /> Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        <Clock className="w-3 h-3" /> Pending Approval
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 font-medium">
                    Owner: {owner.owner_name || 'N/A'} • GST: {owner.gst_number || 'Unregistered'}
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" /> {owner.email}
                    </span>
                    {owner.mobile && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" /> {owner.mobile}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!owner.is_verified ? (
                    <button
                      onClick={() => handleToggleApproval(owner, true)}
                      disabled={updatingId === owner.id}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{updatingId === owner.id ? 'Saving...' : 'Allow Owner'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleToggleApproval(owner, false)}
                      disabled={updatingId === owner.id}
                      className="px-4 py-2 bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 disabled:opacity-50 text-rose-300 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>{updatingId === owner.id ? 'Saving...' : 'Revoke'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};
