import { useState } from 'react';
import Icon from '@/app/components/Icon.jsx';
import { api, fromForm } from '../api.js';
import { COMPANY } from '../content.js';
import { PageHeader, SectionHeading } from '../components.jsx';

const INFO = [
  ['pin', 'Alamat', COMPANY.address],
  ['mail', 'Email', COMPANY.email],
  ['phone', 'Telepon', COMPANY.phone],
  ['globe', 'Website', COMPANY.website],
];

// Kolom form: [name, label, wajib, props input]. Nama kolom = kolom tabel contact_inquiries.
const FIELDS = [
  ['name', 'Nama', true, { maxLength: 120, autoComplete: 'name' }],
  ['email', 'Email', true, { type: 'email', maxLength: 160, autoComplete: 'email' }],
  ['phone', 'Telepon', false, { type: 'tel', maxLength: 30, autoComplete: 'tel' }],
  ['company', 'Perusahaan', false, { maxLength: 160, autoComplete: 'organization' }],
  ['subject', 'Subjek', false, { maxLength: 200 }, true],
];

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
      setMsg(['ok', 'Pesan terkirim. Tim kami akan menghubungi Anda melalui email.']);
    } catch (err) {
      setMsg(['error', `Pesan gagal dikirim: ${err.message}`]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Hubungi Kami" crumb="Kontak" text="Ceritakan kebutuhan Anda. Tim kami akan membalas melalui email." />

      <section className="sip-sec">
        <div className="sip-wrap grid items-start gap-[clamp(24px,4vw,48px)] lg:grid-cols-[.85fr_1.25fr]">
          <div className="sip-rv">
            <SectionHeading eyebrow="Kantor pusat" title="Mari diskusikan proyek Anda" />
            <div className="mt-7 grid gap-3.5">
              {INFO.map(([ic, label, value]) => (
                <div key={label} className="sip-card flex items-center gap-4 px-5 py-[18px]">
                  <span className="sip-icbox"><Icon name={ic} /></span>
                  <div>
                    <b className="block font-semibold leading-snug text-title">{label}</b>
                    <span className="text-[15px] [overflow-wrap:anywhere]">{value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sip-card sip-rv p-[clamp(24px,4vw,40px)]" style={{ '--i': 1 }}>
            <h3>Kirim pesan</h3>
            <form className="mt-6 grid gap-[18px] sm:grid-cols-2" onSubmit={onSubmit}>
              {msg && (
                <div role="status" className={`col-span-full flex items-center gap-2.5 rounded-[10px] border px-4 py-3.5 ${msg[0] === 'ok'
                  ? 'border-tint-2 bg-tint text-title'
                  : 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                  {msg[0] === 'ok' && <Icon name="check" className="text-sip-blue" />}{msg[1]}
                </div>
              )}
              {FIELDS.map(([name, label, required, props, full]) => (
                <div key={name} className={`grid gap-2 ${full ? 'col-span-full' : ''}`}>
                  <label htmlFor={`c-${name}`} className="text-sm font-medium text-title">
                    {label} {required && <i className="not-italic text-sip-blue">*</i>}
                  </label>
                  <input id={`c-${name}`} name={name} className="sip-input" required={required} {...props} />
                </div>
              ))}
              <div className="col-span-full grid gap-2">
                <label htmlFor="c-message" className="text-sm font-medium text-title">Pesan <i className="not-italic text-sip-blue">*</i></label>
                <textarea id="c-message" name="message" className="sip-input min-h-[140px] resize-y" required minLength={5} maxLength={5000} />
              </div>
              <div className="col-span-full flex flex-wrap items-center justify-between gap-4">
                <small className="text-[13px] text-muted">Data Anda hanya dipakai untuk menindaklanjuti pesan ini.</small>
                <button className="sip-btn sip-btn-primary" type="submit" disabled={busy}>
                  {busy ? 'Mengirim…' : <>Kirim Pesan <Icon name="arrow" /></>}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
