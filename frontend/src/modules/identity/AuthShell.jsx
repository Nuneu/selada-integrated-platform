import { Link } from 'react-router-dom';
import logoSip from '@/assets/logo-sip.png';
import Icon from '@/app/components/Icon.jsx';
import { COMPANY } from '@/modules/corporate/content.js';

// Kerangka halaman Masuk/Daftar dengan gaya website publik (token .sip, ikut tema terang/gelap).
// Layar lebar: panel merek di kiri + form di kanan; layar kecil: form saja.
export default function AuthShell({ title, subtitle, onSubmit, children, footer }) {
  return (
    <div className="sip">
      <main className="sip-wrap grid flex-1 place-items-center py-10">
        <div className="sip-card grid w-full max-w-[980px] overflow-hidden lg:grid-cols-[1fr_1.1fr]">
          <aside className="sip-cta hidden flex-col justify-between gap-12 rounded-none p-10 lg:flex">
            <Link to="/" className="flex items-center gap-3 text-white">
              <img src={logoSip} alt="" width="44" height="44" className="h-11 w-11 rounded-[10px] bg-white object-cover" />
              <span>
                <b className="block font-semibold leading-tight">{COMPANY.brand}</b>
                <small className="block text-[13px] leading-tight text-blue-100">IT Solution</small>
              </span>
            </Link>
            <div>
              <h2 className="mb-3 text-white">{COMPANY.slogan}</h2>
              <p>Satu akun untuk memantau proyek, pesanan, dokumen, dan kemitraan bersama SIP.</p>
            </div>
            <ul className="grid gap-3 text-[15px]">
              {['Data proyek tersimpan aman', 'Akses sesuai peran pengguna', 'Pantau progres proyek kapan saja'].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-sip-yellow text-sip-navy"><Icon name="check" className="h-4 w-4" /></span>
                  {t}
                </li>
              ))}
            </ul>
          </aside>

          <form className="grid content-center gap-[18px] p-[clamp(24px,5vw,48px)]" onSubmit={onSubmit}>
            <div className="flex items-center justify-between gap-3">
              <Link to="/" className="lg:hidden"><img src={logoSip} alt="Beranda SIP" width="44" height="44" className="h-11 w-11 rounded-[10px] object-cover" /></Link>
              <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted hover:text-sip-blue">
                <Icon name="back" className="h-4 w-4" /> Kembali ke website
              </Link>
            </div>
            <div>
              <h1 className="text-[clamp(26px,3vw,32px)]">{title}</h1>
              <p className="mt-1.5 text-muted">{subtitle}</p>
            </div>
            {children}
            <p className="text-center text-[15px] text-muted">{footer}</p>
          </form>
        </div>
      </main>
    </div>
  );
}

// Kotak status: ok = biru (tint), selain itu merah (pesan error).
export function Notice({ ok, children }) {
  return (
    <div role={ok ? 'status' : 'alert'} className={`flex items-center gap-2.5 rounded-[10px] border px-4 py-3.5 ${ok
      ? 'border-tint-2 bg-tint text-title'
      : 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'}`}>
      {ok && <Icon name="check" className="shrink-0 text-sip-blue" />}{children}
    </div>
  );
}

export function Field({ id, label, ...props }) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium text-title">{label}</label>
      <input id={id} className="sip-input" {...props} />
    </div>
  );
}
