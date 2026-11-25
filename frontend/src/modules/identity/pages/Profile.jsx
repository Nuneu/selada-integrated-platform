import { useEffect, useState } from 'react';
import { PageHeader } from '@/app/components/ui.jsx';
import { hasIdentityV2Schema, updateOwnEmail, updateOwnPhone } from '../api/index.js';
import { useAuth } from '../auth/AuthProvider.jsx';

const ROLE_LABELS = {
  admin: 'Administrator',
  customer: 'Customer',
  partner: 'Partner',
  karyawan: 'Karyawan',
};

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [schemaReady, setSchemaReady] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setPhone(profile?.phone ?? '');
    setEmail(profile?.email ?? user?.email ?? '');
  }, [profile, user?.email]);

  useEffect(() => {
    let active = true;
    hasIdentityV2Schema()
      .then((ready) => { if (active) setSchemaReady(ready); })
      .catch((schemaError) => { if (active) setError(schemaError.message || 'Versi skema Supabase tidak dapat diperiksa.'); });
    return () => { active = false; };
  }, []);

  const savePhone = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSavingPhone(true);
    try {
      await updateOwnPhone(user.id, phone.trim());
      const updatedProfile = await refreshProfile();
      if (!updatedProfile) throw new Error('Nomor tersimpan, tetapi profil terbaru gagal dimuat.');
      setNotice('Nomor telepon berhasil diperbarui.');
    } catch (saveError) {
      setError(saveError.message || 'Nomor telepon tidak dapat diperbarui.');
    } finally {
      setSavingPhone(false);
    }
  };

  const saveEmail = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSavingEmail(true);
    try {
      await updateOwnEmail(email.trim());
      setNotice('Permintaan perubahan email dikirim. Ikuti tautan konfirmasi dari email Anda.');
    } catch (saveError) {
      setError(saveError.message || 'Email tidak dapat diperbarui.');
    } finally {
      setSavingEmail(false);
    }
  };

  return (
    <>
      <PageHeader title="Profil" subtitle="Informasi akun dan kontak Anda." />
      {error && <div className="error-box" role="alert">{error}</div>}
      {notice && <div className="success-box" role="status">{notice}</div>}
      <div className="card" style={{ maxWidth: 620 }}>
        <div className="field">
          <label htmlFor="p-name">Nama</label>
          <input id="p-name" className="input" value={profile?.full_name ?? ''} readOnly />
        </div>
        <div className="field">
          <label htmlFor="p-role">Role</label>
          <input id="p-role" className="input" value={ROLE_LABELS[profile?.role] ?? profile?.role ?? ''} readOnly />
        </div>
        <form onSubmit={savePhone}>
          <div className="field">
            <label htmlFor="p-phone">Nomor telepon</label>
            <input id="p-phone" className="input" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={40} />
          </div>
          <button className="btn btn-primary" type="submit" disabled={savingPhone}>
            {savingPhone ? 'Menyimpan...' : 'Simpan nomor telepon'}
          </button>
        </form>
        <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '22px 0' }} />
        <form onSubmit={saveEmail}>
          <div className="field">
            <label htmlFor="p-email">Email login</label>
            <input id="p-email" className="input" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={!schemaReady} />
          </div>
          <button className="btn" type="submit" disabled={!schemaReady || savingEmail || email.trim() === (user?.email ?? '')}>
            {savingEmail ? 'Memproses...' : 'Ubah email'}
          </button>
          {!schemaReady && <p style={{ color: 'var(--muted)', marginTop: 10 }}>Perubahan email tersedia setelah migration skema v0.2 dan perbaikan sinkronisasi diterapkan.</p>}
        </form>
        <p style={{ color: 'var(--muted)', marginTop: 16 }}>
          Nama dan foto profil dikelola administrator. Perubahan email memerlukan konfirmasi dari Supabase Auth.
        </p>
      </div>
    </>
  );
}
