// API modul Corporate & Content (Devina) — langsung ke Supabase.
// Hak akses ditegakkan oleh RLS di database/corporate/01_corporate_schema.sql.
import { must, supabase } from '@/app/lib/supabase.js';

export { fromForm } from '@/modules/operations/api/index.js';

export const api = {
  // ---------- Publik (anon) ----------
  // RLS projects_public_portfolio: hanya proyek selesai + is_published.
  getPortfolio: () =>
    must(supabase.from('projects').select('id, code, name, description, finished_at')
      .eq('is_published', true).eq('status', 'completed').is('deleted_at', null)
      .order('finished_at', { ascending: false, nullsFirst: false }).limit(6)),

  // Filter status juga dipasang di query: staf yang login bisa membaca draft lewat RLS.
  getPublishedArticles: (limit = 3) =>
    must(supabase.from('articles').select('id, slug, title, excerpt, cover_url, published_at')
      .eq('status', 'published').is('deleted_at', null).lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false }).limit(limit)),

  getArticle: (slug) =>
    must(supabase.from('articles').select('*').eq('slug', slug).eq('status', 'published')
      .is('deleted_at', null).maybeSingle()),

  // Tanpa .select(): anon tidak punya izin baca contact_inquiries.
  sendInquiry: (payload) => must(supabase.from('contact_inquiries').insert(payload)),

  // ---------- CMS (admin & karyawan) ----------
  getArticles: () =>
    must(supabase.from('articles').select('*').is('deleted_at', null).order('created_at', { ascending: false })),
  saveArticle: (payload, id) =>
    must(id ? supabase.from('articles').update(payload).eq('id', id) : supabase.from('articles').insert(payload)),
  deleteArticle: (id) =>
    must(supabase.from('articles').update({ deleted_at: new Date().toISOString() }).eq('id', id)),

  getInquiries: () =>
    must(supabase.from('contact_inquiries').select('*').order('created_at', { ascending: false })),
  updateInquiry: (id, patch) => must(supabase.from('contact_inquiries').update(patch).eq('id', id)),
  deleteInquiry: (id) => must(supabase.from('contact_inquiries').delete().eq('id', id)),
};
