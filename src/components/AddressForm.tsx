'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const BASE58_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function AddressForm() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const address = value.trim();
    if (!BASE58_ADDRESS.test(address) && !address.startsWith('demo:')) {
      setError('Solanaアドレスの形式が正しくありません');
      return;
    }
    setError(null);
    router.push(`/w/${address}`);
  }

  return (
    <form onSubmit={submit} className="w-full max-w-xl">
      <div className="flex gap-3">
        <input
          className="pixel-input flex-1 px-4 py-3 text-sm"
          placeholder="Solanaアドレスを入力…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          spellCheck={false}
          aria-label="Solanaアドレス"
        />
        <button type="submit" className="pixel-btn px-6 py-3 text-sm">
          しんだん▶
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </form>
  );
}
