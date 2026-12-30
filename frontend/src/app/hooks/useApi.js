import { useEffect, useRef, useState, useCallback } from 'react';

// Hook kecil untuk memuat data + state loading/error (dipakai semua halaman)
export function useApi(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const latest = useRef(0);

  const load = useCallback(() => {
    const id = ++latest.current; // hasil request lama dibuang supaya tidak menimpa yang baru
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcher()
      .then((data) => id === latest.current && setState({ data, loading: false, error: null }))
      .catch((e) => id === latest.current && setState({ data: null, loading: false, error: e.message }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(load, [load]);
  return { ...state, reload: load };
}
