// API modul Business Operations (Gisel) — langsung ke Supabase.
// Hak akses ditegakkan oleh RLS & RPC di database/operations/01_operations_schema.sql;
// fungsi di sini hanya membentuk query. Semua melempar Error bila gagal (cocok dengan useApi).
import { must, supabase } from '@/app/lib/supabase.js';

// Isi <form> -> objek; string kosong jadi null.
export const fromForm = (e) => {
  const f = Object.fromEntries(new FormData(e.currentTarget));
  for (const k in f) if (typeof f[k] === 'string') f[k] = f[k].trim() || null;
  return f;
};

// id -> nama (profiles hanya terbaca pemilik/admin, jadi lewat RPC list_people)
const peopleMap = async () =>
  Object.fromEntries((await must(supabase.rpc('list_people'))).map((u) => [u.id, u.full_name || '(tanpa nama)']));

export const api = {
  // ---------- Proyek ----------
  getProjects: () =>
    must(supabase.from('projects').select('*').is('deleted_at', null).order('created_at', { ascending: false })),

  async getProject(id) {
    const [p, members, clients, updates, names] = await Promise.all([
      must(supabase.from('projects').select('*').eq('id', id).single()),
      must(supabase.from('project_members').select('*').eq('project_id', id)),
      must(supabase.from('project_clients').select('*').eq('project_id', id)),
      must(supabase.from('project_updates').select('*').eq('project_id', id).order('created_at', { ascending: false })),
      peopleMap(),
    ]);
    const name = (uid) => names[uid] ?? '-';
    return {
      ...p,
      members: members.map((m) => ({ ...m, name: name(m.user_id) })),
      clients: clients.map((c) => ({ ...c, name: name(c.client_id) })),
      updates: updates.map((u) => ({ ...u, author: name(u.updated_by) })),
    };
  },

  createProject: (payload) => must(supabase.from('projects').insert(payload).select('id').single()),
  updateProject: (id, patch) => must(supabase.from('projects').update(patch).eq('id', id)),
  deleteProject: (id) => must(supabase.from('projects').update({ deleted_at: new Date().toISOString() }).eq('id', id)),
  addProjectUpdate: (payload) => must(supabase.from('project_updates').insert(payload)),

  getPeople: () => must(supabase.rpc('list_people')),
  addMember: (project_id, user_id, role_label) =>
    must(supabase.from('project_members').insert({ project_id, user_id, role_label: role_label || 'member' })),
  removeMember: (id) => must(supabase.from('project_members').delete().eq('id', id)),
  addClient: (project_id, client_id) => must(supabase.from('project_clients').insert({ project_id, client_id })),
  removeClient: (id) => must(supabase.from('project_clients').delete().eq('id', id)),

  // ---------- Dokumen (Storage bucket "documents") ----------
  getDocuments: () =>
    must(supabase.from('documents').select('*, projects(code, name)').order('created_at', { ascending: false })),

  async uploadDocument({ file, title, project_id, visibility, description }) {
    const path = `${project_id || 'umum'}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]+/g, '_')}`;
    await must(supabase.storage.from('documents').upload(path, file, { contentType: file.type }));
    const { error } = await supabase.from('documents').insert({
      title, project_id, visibility, description,
      file_path: path, file_name: file.name, mime_type: file.type || null, file_size: file.size,
    });
    if (error) {
      await supabase.storage.from('documents').remove([path]); // jangan tinggalkan berkas yatim
      throw new Error(error.message);
    }
  },

  async downloadUrl(doc) {
    const { signedUrl } = await must(
      supabase.storage.from('documents').createSignedUrl(doc.file_path, 60, { download: doc.file_name }),
    );
    return signedUrl;
  },

  async deleteDocument(doc) {
    await must(supabase.from('documents').delete().eq('id', doc.id));
    await supabase.storage.from('documents').remove([doc.file_path]);
  },

  // ---------- Katalog ----------
  getProducts: () =>
    must(supabase.from('products').select('*, product_categories(name)').is('deleted_at', null).order('name')),
  getCategories: () => must(supabase.from('product_categories').select('*').order('name')),
  saveProduct: (payload, id) =>
    must(id ? supabase.from('products').update(payload).eq('id', id) : supabase.from('products').insert(payload)),

  // ---------- Keranjang ----------
  getCart: () =>
    must(
      supabase.from('carts').select('id, cart_items(id, quantity, product_id, products(name, price, stock))')
        .eq('status', 'active').maybeSingle(),
    ),

  // stock null = layanan (tanpa batas). Batas final tetap dicek di checkout().
  async addToCart(product_id, quantity = 1, stock = null) {
    let cart = await must(supabase.from('carts').select('id').eq('status', 'active').maybeSingle());
    if (!cart) cart = await must(supabase.from('carts').insert({}).select('id').single());
    const item = await must(
      supabase.from('cart_items').select('id, quantity').eq('cart_id', cart.id).eq('product_id', product_id).maybeSingle(),
    );
    if (stock != null && (item?.quantity ?? 0) + quantity > stock) {
      throw new Error(`Stok tidak cukup (sisa ${stock}).`);
    }
    return item
      ? must(supabase.from('cart_items').update({ quantity: item.quantity + quantity }).eq('id', item.id))
      : must(supabase.from('cart_items').insert({ cart_id: cart.id, product_id, quantity }));
  },

  setCartQty: (itemId, quantity) =>
    must(quantity > 0
      ? supabase.from('cart_items').update({ quantity }).eq('id', itemId)
      : supabase.from('cart_items').delete().eq('id', itemId)),

  checkout: ({ name, phone, address, note }) =>
    must(supabase.rpc('checkout', { p_name: name, p_phone: phone, p_address: address, p_note: note })),

  // ---------- Pesanan ----------
  getOrders: () =>
    must(supabase.from('orders').select('*, order_items(count)').order('created_at', { ascending: false })),
  getOrder: (id) =>
    must(
      supabase.from('orders').select('*, order_items(*), order_status_logs(*)').eq('id', id)
        .order('created_at', { referencedTable: 'order_status_logs' }).single(),
    ),
  updateOrderStatus: (id, status, note) =>
    must(supabase.rpc('set_order_status', { p_id: id, p_status: status, p_note: note ?? null })),

  // ---------- Laporan ----------
  getReportSummary: (start = null, end = null, tz = 'Asia/Jakarta') =>
    must(supabase.rpc('report_summary', { p_start: start, p_end: end, p_tz: tz })),
  saveReport: (payload) => must(supabase.from('reports').insert(payload)),
  getReports: () => must(supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(20)),
};
