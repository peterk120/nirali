'use client';

import { useState, useEffect } from 'react';
import { getPublicStoreSettings } from '@/lib/api';

export default function FestiveCrackersBackdrop() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const load = () => {
      getPublicStoreSettings()
        .then((res) => {
          const theme = res.success && res.data?.festiveTheme?.activeTheme;
          setActive(Boolean(theme && theme !== 'none'));
        })
        .catch(() => {});
    };
    load();
    window.addEventListener('festive-theme-updated', load);
    return () => window.removeEventListener('festive-theme-updated', load);
  }, []);

  if (!active) return null;

  return (
    <img
      src="/festive/festive-crackers.svg"
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-40"
    />
  );
}
