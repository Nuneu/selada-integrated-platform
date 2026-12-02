import { useState } from 'react';
import { api, fromForm } from '../api.js';

export default function Contact() {
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMsg(null);
    try {
      await api.sendInquiry(fromForm(e));
      form.reset();
      setMsg(['success', 'Pesan terkirim. Tim kami akan menghubungi Anda melalui email.']);
    } catch (err) {
      setMsg(['error', `Pesan gagal dikirim: ${err.message}`]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 style={{ marginBottom: 20 }}>Kontak</h1>
      <form className="card" style={{ maxWidth: 520 }} onSubmit={onSubmit}>
        {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}
        <div className="field">
          <label htmlFor="c-name">Nama *</label>
          <input id="c-name" name="name" className="input" required maxLength={120} />
        </div>
        <div className="field">
          <label htmlFor="c-email">Email *</label>
          <input id="c-email" name="email" type="email" className="input" required maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="c-phone">Telepon</label>
          <input id="c-phone" name="phone" type="tel" className="input" maxLength={30} />
        </div>
        <div className="field">
          <label htmlFor="c-company">Perusahaan</label>
          <input id="c-company" name="company" className="input" maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="c-subject">Subjek</label>
          <input id="c-subject" name="subject" className="input" maxLength={200} />
        </div>
        <div className="field">
          <label htmlFor="c-message">Pesan *</label>
          <textarea id="c-message" name="message" className="input" required minLength={5} maxLength={5000} rows={5} />
        </div>
        <button className="btn btn-accent" type="submit" disabled={busy}>{busy ? 'Mengirim…' : 'Kirim Pesan'}</button>
      </form>
    </>
  );
}
