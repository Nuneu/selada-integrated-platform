import { useEffect, useMemo, useState } from 'react';
import { Badge, PageHeader } from '@/app/components/ui.jsx';
import { getPartners, hasIdentityV2Schema, savePartner, updatePartner } from '../api/index.js';
import { useAuth } from '../auth/AuthProvider.jsx';

const EMPTY_FORM = {
  company_name: '',
  contact_person: '',
  contact_phone: '',
  contact_email: '',
  address: '',
};

export default function Partners() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const [partners, setPartners] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [schemaReady, setSchemaReady] = useState(false);
  const [saving, setSaving] = useState(false);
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
        setPartners(await getPartners());
      } catch (loadError) {
        if (active) setError(loadError.message || 'Data mitra tidak dapat dimuat.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const visiblePartners = useMemo(() => {
    const term = search.trim().toLowerCase();
    return partners.filter((partner) => !term || [
      partner.company_name,
      partner.contact_person,
      partner.contact_email,
      partner.contact_phone,
    ].some((value) => value?.toLowerCase().includes(term)));
  }, [partners, search]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const startEdit = (partner) => {
    setEditingId(partner.id);
    setForm({
      company_name: partner.company_name,
      contact_person: partner.contact_person,
      contact_phone: partner.contact_phone ?? '',
      contact_email: partner.contact_email ?? '',
      address: partner.address ?? '',
    });
    setError('');
    setNotice('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    const payload = {
      company_name: form.company_name.trim(),
      contact_person: form.contact_person.trim(),
      contact_phone: form.contact_phone.trim() || null,
      contact_email: form.contact_email.trim() || null,
      address: form.address.trim() || null,
    };

    try {
      const saved = await savePartner(payload, editingId);
      setPartners((current) => editingId
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setNotice(editingId ? 'Data mitra berhasil diperbarui.' : 'Mitra berhasil ditambahkan.');
      cancelEdit();
    } catch (saveError) {
      setError(saveError.message || 'Data mitra tidak dapat disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const archivePartner = async (partner) => {
    if (!window.confirm(`Arsipkan mitra ${partner.company_name}?`)) return;
    setError('');
    setNotice('');
    try {
      const saved = await updatePartner(partner.id, { is_active: false, deleted_at: new Date().toISOString() });
      setPartners((current) => current.map((item) => item.id === saved.id ? saved : item));
      setNotice(`${partner.company_name} berhasil diarsipkan.`);
    } catch (saveError) {
      setError(saveError.message || 'Mitra tidak dapat diarsipkan.');
    }
  };

  const restorePartner = async (partner) => {
    setError('');
    setNotice('');
    try {
      const saved = await updatePartner(partner.id, { is_active: true, deleted_at: null });
      setPartners((current) => current.map((item) => item.id === saved.id ? saved : item));
      setNotice(`${partner.company_name} berhasil dipulihkan.`);
    } catch (saveError) {
      setError(saveError.message || 'Mitra tidak dapat dipulihkan.');
    }
  };

  const togglePartnerStatus = async (partner) => {
    setError('');
    setNotice('');
    try {
      const saved = await updatePartner(partner.id, { is_active: !partner.is_active });
      setPartners((current) => current.map((item) => item.id === saved.id ? saved : item));
      setNotice(`Status ${partner.company_name} berhasil diperbarui.`);
    } catch (saveError) {
      setError(saveError.message || 'Status mitra tidak dapat diperbarui.');
    }
  };

  return (
    <>
      <PageHeader
        title={isAdmin ? 'Manajemen Mitra' : 'Mitra Saya'}
        subtitle={isAdmin ? 'Kelola data dan status mitra perusahaan.' : 'Informasi perusahaan mitra Anda.'}
      />
      {error && <div className="error-box" role="alert">{error}</div>}
      {notice && <div className="success-box" role="status">{notice}</div>}

      {schemaReady && isAdmin && (
        <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, marginBottom: 14 }}>{editingId ? 'Ubah data mitra' : 'Tambah mitra'}</h2>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="partner-company">Nama perusahaan *</label>
              <input id="partner-company" name="company_name" className="input" value={form.company_name} onChange={updateField} required maxLength={200} />
            </div>
            <div className="field">
              <label htmlFor="partner-contact">Nama kontak *</label>
              <input id="partner-contact" name="contact_person" className="input" value={form.contact_person} onChange={updateField} required maxLength={200} />
            </div>
            <div className="field">
              <label htmlFor="partner-phone">Nomor telepon</label>
              <input id="partner-phone" name="contact_phone" className="input" value={form.contact_phone} onChange={updateField} maxLength={40} />
            </div>
            <div className="field">
              <label htmlFor="partner-email">Email kontak</label>
              <input id="partner-email" name="contact_email" type="email" className="input" value={form.contact_email} onChange={updateField} maxLength={254} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="partner-address">Alamat</label>
            <textarea id="partner-address" name="address" className="input" value={form.address} onChange={updateField} maxLength={2000} />
          </div>
          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : editingId ? 'Simpan perubahan' : 'Tambah mitra'}</button>
            {editingId && <button type="button" className="btn" onClick={cancelEdit}>Batal</button>}
          </div>
        </form>
      )}

      {schemaReady && <div className="card" style={{ marginBottom: 16 }}>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="partner-search">Cari perusahaan atau kontak</label>
          <input id="partner-search" className="input" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
      </div>}

      {schemaReady && <div className="card table-wrap">
        {loading ? <div className="state">Memuat mitra...</div> : error && partners.length === 0 ? null : partners.length === 0 ? (
          <div className="state">Belum ada data mitra.</div>
        ) : visiblePartners.length === 0 ? (
          <div className="state">Tidak ada mitra yang cocok dengan pencarian.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Perusahaan</th><th>Kontak</th><th>Email / Telepon</th><th>Status</th>{isAdmin && <th>Tindakan</th>}</tr>
            </thead>
            <tbody>
              {visiblePartners.map((partner) => (
                <tr key={partner.id}>
                  <td>
                    <strong>{partner.company_name}</strong>
                    {partner.address && <><br /><small style={{ color: 'var(--muted)' }}>{partner.address}</small></>}
                  </td>
                  <td>{partner.contact_person}</td>
                  <td>{partner.contact_email || '—'}<br /><small style={{ color: 'var(--muted)' }}>{partner.contact_phone || '—'}</small></td>
                  <td>
                    {partner.deleted_at
                      ? <Badge map={{ archived: ['Diarsipkan', 'gray'] }} value="archived" />
                      : <Badge map={{ active: ['Aktif', 'green'], inactive: ['Nonaktif', 'red'] }} value={partner.is_active ? 'active' : 'inactive'} />}
                  </td>
                  {isAdmin && (
                    <td>
                      <div className="row">
                        <button type="button" className="btn" disabled={Boolean(partner.deleted_at)} onClick={() => startEdit(partner)}>Ubah</button>
                        {partner.deleted_at ? (
                          <button type="button" className="btn" onClick={() => restorePartner(partner)}>Pulihkan</button>
                        ) : (
                          <>
                            <button type="button" className="btn" onClick={() => togglePartnerStatus(partner)}>{partner.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                            <button type="button" className="btn" onClick={() => archivePartner(partner)}>Arsipkan</button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>}
    </>
  );
}
