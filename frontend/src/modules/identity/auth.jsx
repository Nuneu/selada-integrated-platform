// Modul User & Partner — pemilik: Nuneu
// Autentikasi (Supabase Auth) + Role-Based Access Control (RBAC).
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Icon from '@/app/components/Icon.jsx';
import { supabase } from '@/app/lib/supabase.js';

// role -> [label, warna badge]. Nilai sama dengan enum user_role di database.
export const ROLE = {
  admin: ['Admin', 'yellow'],
  karyawan: ['Karyawan', 'blue'],
  partner: ['Mitra', 'green'],
  customer: ['Pelanggan', 'gray'],
};

const ERROR_ID = {
  'Invalid login credentials': 'Email atau kata sandi salah.',
  'Email not confirmed': 'Email belum dikonfirmasi. Cek kotak masuk email kamu.',
  'User already registered': 'Email sudah terdaftar.',
  'A user with this email address has already been registered': 'Email sudah terdaftar.',
  'email rate limit exceeded': 'Terlalu banyak pendaftaran. Coba lagi nanti.',
  'New password should be different from the old password.': 'Kata sandi baru harus berbeda dari yang lama.',
  current_password_invalid: 'Kata sandi lama salah.', // kode galat: pesannya sama dengan galat sandi lama kosong
  'duplicate key value violates unique constraint "partner_applications_one_pending"': 'Masih ada pengajuan yang menunggu ditinjau.',
};
// Isi pesannya mengikuti aturan sandi di Supabase Auth, jadi dicocokkan dari awal kalimatnya.
export const pesanError = (e) => (/^Password should (be at least|contain)/.test(e?.message)
  ? 'Kata sandi minimal 8 karakter dan harus memuat huruf besar, huruf kecil, dan angka.' : null)
  ?? ERROR_ID[e?.code] ?? ERROR_ID[e?.message] ?? e?.message ?? 'Terjadi kesalahan.';

// Props input teks wajib: `required` saja masih meloloskan isian yang hanya berisi spasi.
export const WAJIB = { required: true, pattern: '.*\\S.*', title: 'Tidak boleh hanya berisi spasi' };

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = belum dicek
  const [prof, setProf] = useState({ for: null, data: null });
  const [loggedOut, setLoggedOut] = useState(false); // keluar lewat tombol, bukan karena sesi habis
  const userId = session?.user?.id ?? null;

  useEffect(() => {
    // INITIAL_SESSION langsung terpanggil saat subscribe
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!userId) return setProf({ for: null, data: null });
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    // Gagal memuat bukan berarti nonaktif: pertahankan profil yang sudah ada, atau tandai error.
    setProf((p) => (error ? (p.for === userId ? p : { for: userId, data: null, error: true }) : { for: userId, data }));
  }, [userId]);

  useEffect(() => { refreshProfile(); }, [refreshProfile]);

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(pesanError(error));
    const { data: p, error: profError } = await supabase.from('profiles').select('is_active').eq('id', data.user.id).maybeSingle();
    if (profError) throw new Error('Gagal memuat profil. Coba lagi.');
    if (!p?.is_active) {
      await supabase.auth.signOut();
      throw new Error('Akun dinonaktifkan. Hubungi admin.');
    }
    setLoggedOut(false);
  };

  const value = {
    session,
    profile: userId ? prof.data : null,
    profileError: userId !== null && !!prof.error,
    role: userId ? prof.data?.role : null,
    loading: session === undefined || (userId !== null && prof.for !== userId),
    signIn,
    loggedOut,
    signOut: async () => {
      setLoggedOut(true);
      await supabase.auth.signOut();
    },
    refreshProfile,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// Penjaga route: wajib login, akun aktif, dan (opsional) role tertentu.
export function RequireAuth({ roles, children }) {
  const { loading, session, profile, profileError, loggedOut, refreshProfile } = useAuth();
  const location = useLocation();

  if (loading) return <div className="card state">Memuat…</div>;
  // Setelah tombol Keluar, pengguna berikutnya tidak diarahkan ke halaman terakhir pengguna ini.
  if (!session) return <Navigate to="/login" replace state={loggedOut ? null : { from: location.pathname }} />;
  if (profileError)
    return (
      <div className="card state">
        <p style={{ marginBottom: 12 }}>Gagal memuat profil. Periksa koneksi internet kamu.</p>
        <button className="btn" onClick={refreshProfile}>Coba lagi</button>
      </div>
    );
  if (!profile?.is_active)
    return (
      <div className="card state">
        <p style={{ marginBottom: 12 }}>Akun kamu nonaktif. Hubungi admin.</p>
        <LogoutButton />
      </div>
    );
  if (roles && !roles.includes(profile.role))
    return <div className="card state">Kamu tidak punya akses ke halaman ini.</div>;
  return children;
}

// Tombol Keluar dengan dialog konfirmasi (<dialog> native: Esc menutup, fokus terkunci di dialog).
export function LogoutButton() {
  const { signOut } = useAuth();
  const dialog = useRef(null);
  const close = () => dialog.current.close();
  return (
    <>
      <button className="btn" onClick={() => dialog.current.showModal()}>Keluar</button>
      <dialog
        ref={dialog} className="confirm-dialog" aria-labelledby="logout-title" aria-describedby="logout-desc"
        onClick={(e) => e.target === dialog.current && close()} // klik di luar kotak = batal
      >
        <div className="confirm-body">
          <div className="confirm-icon"><Icon name="logout" /></div>
          <h3 id="logout-title">Keluar dari akun?</h3>
          <p id="logout-desc">Kamu perlu masuk lagi untuk membuka dashboard.</p>
          <div className="confirm-actions">
            <button className="btn" onClick={close}>Batal</button>
            <button className="btn btn-danger" onClick={signOut}>Ya, keluar</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
