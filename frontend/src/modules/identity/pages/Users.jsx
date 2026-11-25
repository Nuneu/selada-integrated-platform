import { useEffect, useMemo, useState } from 'react';
import { Badge, PageHeader } from '@/app/components/ui.jsx';
import { getPartners, getUsers, hasIdentityV2Schema, updateUser } from '../api/index.js';
import { useAuth } from '../auth/AuthProvider.jsx';

const ROLE = {
  admin: ['Administrator', 'yellow'],
  customer: ['Customer', 'blue'],
  partner: ['Partner', 'green'],
  karyawan: ['Karyawan', 'gray'],
};

export default function Users() {
  const { profile: actor } = useAuth();
  const [users, setUsers] = useState([]);
  const [partners, setPartners] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [schemaReady, setSchemaReady] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const ready = await hasIdentityV2Schema();
        if (!active) return;
        setSchemaReady(ready);
        if (!ready) {
          setError('Skema User & Partner v0.2 belum diterapkan di Supabase. Pengelolaan data dinonaktifkan sampai migration ALTER selesai.');
          return;
        }
        const [userRows, partnerRows] = await Promise.all([getUsers(), getPartners()]);
        if (!active) return;
        setUsers(userRows);
        setPartners(partnerRows);
      } catch (loadError) {
        if (active) setError(loadError.message || 'Data pengguna tidak dapat dimuat.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const visibleUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((user) => {
      if (!term) return true;
      return `${user.full_name} ${user.email}`.toLowerCase().includes(term);
    });
  }, [users, search]);

  const setDraft = (user, changes) => {
    setDrafts((current) => ({
      ...current,
      [user.id]: {
        full_name: current[user.id]?.full_name ?? user.full_name ?? '',
        role: current[user.id]?.role ?? user.role,
        partner_id: current[user.id]?.partner_id ?? user.partner_id,
        ...changes,
      },
    }));
  };

  const saveAccess = async (user) => {
    const draft = drafts[user.id] ?? { full_name: user.full_name ?? '', role: user.role, partner_id: user.partner_id };
    if (draft.role === 'partner' && !draft.partner_id) {
      setError('Pilih mitra untuk akun dengan role Partner.');
      return;
    }

    setError('');
    setNotice('');
    try {
      const saved = await updateUser(user.id, {
        full_name: draft.full_name.trim(),
        role: draft.role,
        partner_id: draft.role === 'partner' ? draft.partner_id : null,
      });
      setUsers((current) => current.map((item) => item.id === saved.id ? saved : item));
      setDrafts((current) => {
        const next = { ...current };
        delete next[user.id];
        return next;
      });
      setNotice(`Hak akses ${saved.email} berhasil diperbarui.`);
    } catch (saveError) {
      setError(saveError.message || 'Hak akses tidak dapat diperbarui.');
    }
  };

  const updateStatus = async (user, changes, message) => {
    setError('');
    setNotice('');
    try {
      const saved = await updateUser(user.id, changes);
      setUsers((current) => current.map((item) => item.id === saved.id ? saved : item));
      setNotice(message);
    } catch (saveError) {
      setError(saveError.message || 'Status pengguna tidak dapat diperbarui.');
    }
  };

  const archiveUser = async (user) => {
    if (!window.confirm(`Arsipkan akun ${user.email}?`)) return;
    await updateStatus(
      user,
      { is_active: false, deleted_at: new Date().toISOString() },
      `${user.email} diarsipkan.`,
    );
  };

  const restoreUser = async (user) => {
    await updateStatus(user, { is_active: true, deleted_at: null }, `${user.email} dipulihkan.`);
  };

  const activePartners = partners.filter((partner) => partner.is_active && !partner.deleted_at);

  return (
    <>
      <PageHeader title="Pengguna" subtitle="Kelola profil, role, dan status pengguna." />
      {error && <div className="error-box" role="alert">{error}</div>}
      {notice && <div className="success-box" role="status">{notice}</div>}
      {schemaReady && <div className="card" style={{ marginBottom: 16 }}>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="user-search">Cari nama atau email</label>
          <input id="user-search" className="input" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
      </div>}
      {schemaReady && <div className="card table-wrap">
        {loading ? <div className="state">Memuat pengguna...</div> : error && users.length === 0 ? null : users.length === 0 ? (
          <div className="state">Belum ada pengguna.</div>
        ) : visibleUsers.length === 0 ? (
          <div className="state">Tidak ada pengguna yang cocok dengan pencarian.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Nama / Email</th><th>Role</th><th>Mitra</th><th>Status</th><th>Tindakan</th></tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => {
                const draft = drafts[user.id] ?? { full_name: user.full_name ?? '', role: user.role, partner_id: user.partner_id };
                const changed = draft.full_name !== (user.full_name ?? '')
                  || draft.role !== user.role
                  || draft.partner_id !== user.partner_id;
                const archived = Boolean(user.deleted_at);
                return (
                  <tr key={user.id}>
                    <td>
                      <input
                        className="input"
                        aria-label={`Nama untuk ${user.email}`}
                        value={draft.full_name}
                        disabled={archived}
                        onChange={(event) => setDraft(user, { full_name: event.target.value })}
                        maxLength={200}
                      />
                      <br /><small style={{ color: 'var(--muted)' }}>{user.email}</small>
                    </td>
                    <td>
                      <select
                        className="input"
                        value={draft.role}
                        disabled={archived || user.id === actor?.id}
                        onChange={(event) => setDraft(user, { role: event.target.value })}
                      >
                        {Object.entries(ROLE).map(([value, [label]]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </td>
                    <td>
                      {draft.role === 'partner' ? (
                        <select
                          className="input"
                          aria-label={`Mitra untuk ${user.email}`}
                          value={draft.partner_id ?? ''}
                          disabled={archived || user.id === actor?.id}
                          onChange={(event) => setDraft(user, { partner_id: event.target.value || null })}
                        >
                          <option value="">Pilih mitra</option>
                          {activePartners.map((partner) => <option key={partner.id} value={partner.id}>{partner.company_name}</option>)}
                        </select>
                      ) : <span style={{ color: 'var(--muted)' }}>—</span>}
                    </td>
                    <td>
                      {archived
                        ? <Badge map={{ archived: ['Diarsipkan', 'gray'] }} value="archived" />
                        : <Badge map={{ active: ['Aktif', 'green'], inactive: ['Nonaktif', 'red'] }} value={user.is_active ? 'active' : 'inactive'} />}
                    </td>
                    <td>
                      <div className="row">
                        {changed && <button className="btn btn-primary" type="button" onClick={() => saveAccess(user)}>Simpan</button>}
                        {archived && (
                          <button className="btn" type="button" onClick={() => restoreUser(user)}>Pulihkan</button>
                        )}
                        {!archived && user.id !== actor?.id && (
                          <>
                            <button
                              className="btn"
                              type="button"
                              onClick={() => updateStatus(user, { is_active: !user.is_active }, `Status ${user.email} diperbarui.`)}
                            >
                              {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                            <button
                              className="btn"
                              type="button"
                              onClick={() => archiveUser(user)}
                            >
                              Arsipkan
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>}
      {schemaReady && <p style={{ color: 'var(--muted)', marginTop: 12 }}>
        Pembuatan akun baru memerlukan Edge Function dengan service role key; key tersebut tidak boleh ditempatkan di frontend.
      </p>}
    </>
  );
}
