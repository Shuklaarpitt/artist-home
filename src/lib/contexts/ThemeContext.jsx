import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Initialize from localStorage or default to system
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('artist_theme') || 'system';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    // 1. NUKE all existing classes on the HTML tag so nothing gets stuck
    root.className = '';

    // 2. Apply the correct new class
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }

    // 3. Save preference
    localStorage.setItem('artist_theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);