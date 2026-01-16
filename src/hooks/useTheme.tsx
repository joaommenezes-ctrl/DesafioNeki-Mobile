import React, { createContext, useContext, useState, useMemo, type ReactNode } from 'react';
export interface ThemeContextData {
  darkMode: boolean;
  toggleTheme: () => void;
}
export const ThemeContext = createContext({} as ThemeContextData);
interface ThemeProviderProps {
  children: ReactNode;
}
export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [darkMode, setDarkMode] = useState(false);
  const toggleTheme = () => {
    setDarkMode((prev) => !prev);
  };
  const contextValue = useMemo(() => ({
    darkMode,
    toggleTheme
  }), [darkMode]);
  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};
export const useTheme = (): ThemeContextData => {
  return useContext(ThemeContext);
};