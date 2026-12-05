/** @type {import('tailwindcss').Config} */
// Tailwind dipakai untuk website publik (modul Corporate). Dasbor /app masih memakai theme.css.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  // Preflight dimatikan supaya reset Tailwind tidak mengubah tampilan dasbor;
  // reset khusus website publik ada di src/app/styles/public.css (di bawah .sip).
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        // Token yang berganti otomatis saat tema terang/gelap (nilainya di public.css).
        page: 'var(--bg)',
        soft: 'var(--soft)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        line: 'var(--line)',
        title: 'var(--title)',
        ink: 'var(--text)',
        muted: 'var(--muted)',
        tint: 'var(--tint)',
        'tint-2': 'var(--tint-2)',
        // Warna identitas SIP (tetap di kedua tema).
        sip: {
          blue: '#3b82f6',
          'blue-600': '#2563eb',
          'blue-700': '#1d4ed8',
          yellow: '#facc15',
          navy: '#0b1f44',
        },
      },
      boxShadow: {
        card: 'var(--shadow)',
        lift: 'var(--lift)',
      },
    },
  },
  plugins: [],
};
