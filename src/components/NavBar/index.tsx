import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { styles } from './style';

interface NavbarProps {
  onLogout: () => void;
}

export const Navbar = ({ onLogout }: NavbarProps) => {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <View style={[styles.container, darkMode && styles.containerDark]}>
      <View style={styles.logoContainer}>
        <View style={styles.logoIconBg}>
           <MaterialIcons name="apartment" size={24} color="#FFF" />
        </View>
        <Text style={[styles.logoText, darkMode && styles.textWhite]}>
          Event <Text style={styles.logoBold}>Hub</Text>
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity 
          onPress={toggleTheme} 
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Feather 
            name={darkMode ? "sun" : "moon"} 
            size={20} 
            color={darkMode ? "#0FFCBE" : "#64748B"} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={onLogout} 
          style={[styles.logoutBtn, darkMode && styles.logoutBtnDark]}
          activeOpacity={0.7}
        >
          <Feather name="log-out" size={16} color="#FF4D4D" />
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};