import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, ActivityIndicator, 
  KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather, MaterialIcons } from '@expo/vector-icons'; 

import { useTheme } from '../../hooks/useTheme';
import { login } from '../../services/authService';
import { ModalAlert } from '../../components/ModalAlert';
import { styles } from './style';
import { RootStackParamList } from '../../types/navigation';

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const Login = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { darkMode, toggleTheme } = useTheme();
  
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    message: string;
    type: 'success' | 'error';
  }>({
    visible: false,
    message: '',
    type: 'success'
  });

  useEffect(() => {
    const loadCredentials = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem('@App:email');
        const savedPassword = await AsyncStorage.getItem('@App:senha');
        
        if (savedEmail && savedPassword) {
          setEmail(savedEmail);
          setSenha(savedPassword);
          setRememberMe(true);
        }
      } catch (error) {
        console.log('Erro ao carregar credenciais', error);
      }
    };
    loadCredentials();
  }, []);

  const showAlert = (message: string, type: 'success' | 'error') => {
    setAlertConfig({ visible: true, message, type });
  };

  const handleLogin = async () => {
    if (!email || !senha) {
      showAlert('Preencha todos os campos', 'error');
      return;
    }
    setLoading(true);
    try {
      await login({ email, senha });

      if (rememberMe) {
        await AsyncStorage.setItem('@App:email', email);
        await AsyncStorage.setItem('@App:senha', senha);
      } else {
        await AsyncStorage.removeItem('@App:email');
        await AsyncStorage.removeItem('@App:senha');
      }

      navigation.replace('Home');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha no login';
      showAlert(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    icon: keyof typeof Feather.glyphMap, 
    placeholder: string, 
    value: string, 
    onChangeText: (text: string) => void, 
    secureTextEntry?: boolean, 
    rightIcon?: React.ReactNode
  ) => (
    <View style={[styles.inputContainer, darkMode && styles.inputContainerDark]}>
      <Feather name={icon} size={20} color={darkMode ? "#94A3B8" : "#64748B"} />
      <TextInput
        style={[styles.input, darkMode && styles.inputDark]}
        placeholder={placeholder}
        placeholderTextColor={darkMode ? "#64748B" : "#94A3B8"}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        autoCapitalize="none"
        keyboardType={icon === 'mail' ? 'email-address' : 'default'}
      />
      {rightIcon}
    </View>
  );

  return (
    <View style={[styles.container, darkMode && styles.containerDark]}>
      <TouchableOpacity 
        style={[styles.themeButton, darkMode && styles.themeButtonDark]} 
        onPress={toggleTheme}
      >
        <Feather name={darkMode ? "sun" : "moon"} size={20} color={darkMode ? "#0FFCBE" : "#106EBE"} />
      </TouchableOpacity>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, justifyContent: 'center' }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            
          <View style={[styles.card, darkMode && styles.cardDark]}>
            <View style={styles.logoContainer}>
              <MaterialIcons name="apartment" size={32} color="#FFF" />
            </View>

            <Text style={[styles.title, darkMode && styles.titleDark]}>Bem-vindo de volta!</Text>
            <Text style={[styles.subtitle, darkMode && styles.subtitleDark]}>
              Insira suas credenciais para acessar o painel.
            </Text>

            {renderInput('mail', 'seu@email.com', email, setEmail)}
            
            {renderInput('lock', 'Sua senha', senha, setSenha, !showPassword, 
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Feather name={showPassword ? "eye" : "eye-off"} size={20} color={darkMode ? "#94A3B8" : "#64748B"} />
              </TouchableOpacity>
            )}

            <TouchableOpacity 
              style={styles.rememberContainer} 
              onPress={() => setRememberMe(!rememberMe)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.checkbox, 
                darkMode && styles.checkboxDark,
                rememberMe && styles.checkboxChecked
              ]}>
                {rememberMe && <Feather name="check" size={12} color="#FFF" />}
              </View>
              <Text style={[styles.rememberText, darkMode && styles.rememberTextDark]}>
                Lembrar email e senha
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.button} 
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Entrar</Text>}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.linkButton} 
              onPress={() => navigation.navigate('Cadastro')}
            >
              <Text style={[styles.linkText, darkMode && styles.subtitleDark]}>
                Não tem uma conta? <Text style={styles.linkTextBold}>Cadastre-se</Text>
              </Text>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {alertConfig.visible && (
        <ModalAlert 
          message={alertConfig.message} 
          type={alertConfig.type} 
          onClose={() => setAlertConfig(prev => ({...prev, visible: false}))} 
        />
      )}
    </View>
  );
};