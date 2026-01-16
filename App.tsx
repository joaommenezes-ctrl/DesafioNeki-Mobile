import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Routes } from './src/routers';
import { ThemeProvider, useTheme } from './src/hooks/useTheme';
const AppContent = () => {
  const { darkMode } = useTheme();
  return (
    <>
      <StatusBar 
        style={darkMode ? 'light' : 'dark'} 
        backgroundColor={darkMode ? '#020617' : '#F0F6FF'} 
        translucent={false} 
      />
      <Routes />
    </>
  );
};
export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}