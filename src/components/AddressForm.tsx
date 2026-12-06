'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BASE58_ADDRESS } from '@/lib/address';
import { useLanguage } from './i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';
import { BitButton, BitInput } from './ui/8bit';

export function AddressForm() {
  const router = useRouter();
  const { locale } = useLanguage();
  const t = getMessages(locale).addressForm;
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const address = value.trim();
    if (!BASE58_ADDRESS.test(address) && !address.startsWith('demo:')) {
      setError(true);
      return;
    }
    setError(false);
    router.push(`/w/${address}`);
  }

  return (
    <form onSubmit={submit} className="w-full max-w-xl">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <BitInput
          wrapperClassName="flex-1"
          placeholder={t.placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          spellCheck={false}
          aria-label={t.label}
        />
        <BitButton type="submit" variant="success" size="lg">
          {t.submit}
        </BitButton>
      </div>
      {error && <p className="mt-2 text-sm text-danger">{t.invalid}</p>}
    </form>
  );
}
