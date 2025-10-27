import React, { createContext, useState, useContext } from 'react';
import { useColorScheme } from 'react-native';

// 1. Define the type for the context state
interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

// Default value for the context
const defaultContext: ThemeContextType = {
  theme: 'light',
  toggleTheme: () => {},
};

// 2. Create the Context
const ThemeContext = createContext<ThemeContextType>(defaultContext);

// 3. Create the Provider component
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Use device's preference as initial state
  const colorScheme = useColorScheme();
  const [theme, setTheme] = useState<'light' | 'dark'>(colorScheme === 'dark' ? 'dark' : 'light');

  const toggleTheme = () => {
    setTheme(currentTheme => (currentTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// 4. Custom hook for consuming the theme
export const useTheme = () => useContext(ThemeContext);