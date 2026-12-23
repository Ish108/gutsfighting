import { useCallback, useEffect, useState } from 'react';

export type GutsTheme = 'canvas' | 'night';

export function useTheme() {
  const [theme, setTheme] = useState<GutsTheme>(() => {
    if (typeof document === 'undefined') return 'canvas';
    return document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'canvas';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'night' ? '#11100F' : '#F4F1EA');
    }
    try {
      localStorage.setItem('guts-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'canvas' ? 'night' : 'canvas'));
  }, []);

  return { theme, toggleTheme };
}

