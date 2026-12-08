'use client';

import { useCallback, useEffect, useState } from 'react';

const THEME_EVENT = 'portfolio-theme-change';

export function useTheme() {
  const [isDark, setIsDark] = useState<boolean>(true);

  useEffect(() => {
    let dark = true;
    try {
      const saved = window.localStorage.getItem('theme');
      dark = saved !== 'light';
    } catch {
      dark = true;
    }
    setIsDark(dark);
    document.documentElement.classList.toggle('dark', dark);

    function handleThemeChange(event: Event) {
      const detail = (event as CustomEvent<{ dark?: boolean }>).detail;
      if (typeof detail?.dark === 'boolean') {
        setIsDark(detail.dark);
      }
    }

    window.addEventListener(THEME_EVENT, handleThemeChange);
    return () => window.removeEventListener(THEME_EVENT, handleThemeChange);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
    setIsDark(next);
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { dark: next } }));
  }, []);

  return { isDark, toggleTheme };
}
