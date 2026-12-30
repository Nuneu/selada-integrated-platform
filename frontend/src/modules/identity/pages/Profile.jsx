import { useState } from 'react';
import { Badge, PageHeader } from '@/app/components/ui.jsx';
import { useBusy } from '@/app/hooks/useBusy.js';
import { supabase } from '@/app/lib/supabase.js';
import { pesanError, ROLE, useAuth, WAJIB } from '../auth.jsx';

// Profil pengguna: ubah nama/telepon dan kata sandi.
// Email, role, dan status hanya bisa diubah admin (dijaga trigger protect_profile_columns).
export default function Profile() {
  const { profile, refreshProfile } = useAuth();
  const [msg, setMsg] = useState(null);
  const [busy, lock] = useBusy();

  const saveProfile = lock(async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.from('profiles')
      .update({ full_name: f.get('full_name').trim(), phone: f.get('phone').trim() || null })
      .eq('id', profile.id);
    setMsg(error ? ['error', pesanError(error)] : ['success', 'Profil disimpan.']);
    refreshProfile();
  });

  const savePassword = lock(async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get('password') !== f.get('password2')) return setMsg(['error', 'Konfirmasi kata sandi tidak sama.']);
    // current_password baru diperiksa server bila "Require current password" menyala di Supabase Auth.
    const { error } = await supabase.auth.updateUser({ password: f.get('password'), current_password: f.get('old') });
    setMsg(error ? ['error', pesanError(error)] : ['success', 'Kata sandi diganti.']);
    if (!error) form.reset();
  });

  return (
    <>
      <PageHeader title="Profil" subtitle="Data akun kamu." />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}
      <div className="grid-2">
        <form className="card" onSubmit={saveProfile} key={profile.updated_at}>
          <h3 style={{ marginBottom: 12 }}>Data Akun</h3>
          <div className="field">
            <label htmlFor="p-email">Email</label>
            <input id="p-email" className="input" value={profile.email} disabled />
          </div>
          <div className="field">
            <label>Role</label>
            <div><Badge map={ROLE} value={profile.role} /></div>
          </div>
          <div className="field">
            <label htmlFor="p-name">Nama lengkap</label>
            <input id="p-name" name="full_name" className="input" {...WAJIB} maxLength={150} defaultValue={profile.full_name} />
          </div>
          <div className="field">
            <label htmlFor="p-phone">Telepon</label>
            <input id="p-phone" name="phone" className="input" defaultValue={profile.phone ?? ''} />
          </div>
          <button className="btn btn-primary" type="submit" disabled={busy}>Simpan</button>
        </form>

        <form className="card" onSubmit={savePassword}>
          <h3 style={{ marginBottom: 12 }}>Ganti Kata Sandi</h3>
          <div className="field">
            <label htmlFor="p-old">Kata sandi lama</label>
            <input id="p-old" name="old" type="password" className="input" required autoComplete="current-password" />
          </div>
          <div className="field">
            <label htmlFor="p-pass">Kata sandi baru</label>
            <input id="p-pass" name="password" type="password" className="input" required minLength={8} autoComplete="new-password" />
          </div>
          <div className="field">
            <label htmlFor="p-pass2">Ulangi kata sandi</label>
            <input id="p-pass2" name="password2" type="password" className="input" required minLength={8} autoComplete="new-password" />
          </div>
          <button className="btn btn-primary" type="submit" disabled={busy}>Ganti</button>
        </form>
      </div>
    </>
  );
}
