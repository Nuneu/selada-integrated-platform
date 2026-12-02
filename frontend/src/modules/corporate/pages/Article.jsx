import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState } from '@/app/components/ui.jsx';
import { tanggal } from '@/app/lib/format.js';

export default function Article() {
  const { slug } = useParams();
  const { data: a, loading, error, reload } = useApi(() => api.getArticle(slug), [slug]);

  return (
    <AsyncState loading={loading} error={error} empty={!a} onRetry={reload}>
      {a && (
        <article style={{ maxWidth: 720, margin: '0 auto' }}>
          <Link to="/#news" style={{ color: 'var(--muted)' }}>← Kembali ke berita</Link>
          <h1 style={{ margin: '16px 0 8px' }}>{a.title}</h1>
          <p style={{ color: 'var(--muted)', marginBottom: 20 }}>{tanggal(a.published_at)}</p>
          {a.cover_url && <img src={a.cover_url} alt="" style={{ width: '100%', borderRadius: 12, marginBottom: 20 }} />}
          {/* Konten disimpan sebagai teks biasa (bukan HTML) supaya aman dari XSS. */}
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{a.content}</div>
        </article>
      )}
    </AsyncState>
  );
}
