import { useState } from 'react';

// Kunci aksi selama masih diproses, supaya klik ganda tidak mengirim data dua kali.
// Pemakaian: const [busy, lock] = useBusy(); <form onSubmit={lock(submit)}> <button disabled={busy}>
export function useBusy() {
  const [busy, setBusy] = useState(false);
  const lock = (fn) => async (...args) => {
    if (busy) return args[0]?.preventDefault?.();
    setBusy(true);
    try {
      await fn(...args);
    } finally {
      setBusy(false);
    }
  };
  return [busy, lock];
}
