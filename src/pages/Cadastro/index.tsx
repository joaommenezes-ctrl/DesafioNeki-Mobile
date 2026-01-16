import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, ActivityIndicator, 
  KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather, MaterialIcons } from '@expo/vector-icons';

import { useTheme } from '../../hooks/useTheme';
import { registerAdmin } from '../../services/authService';
import { ModalAlert } from '../../components/ModalAlert';
import { styles } from './style';

type RootStackParamList = {
  Login: undefined;
  Home: undefined;
};

type CadastroScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const Cadastro = () => {
  const navigation = useNavigation<CadastroScreenNavigationProp>();
  const { darkMode, toggleTheme } = useTheme();
  
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    message: string;
    type: 'success' | 'error';
  }>({
    visible: false,
    message: '',
    type: 'success'
  });

  const showAlert = (message: string, type: 'success' | 'error') => {
    setAlertConfig({ visible: true, message, type });
  };

  const handleRegister = async () => {
    if (!nome || !email || !senha || !confirmarSenha) {
      showAlert('Preencha todos os campos', 'error');
      return;
    }

    if (senha !== confirmarSenha) {
      showAlert('As senhas não coincidem.', 'error');
      return;
    }

    setLoading(true);
    try {
      await registerAdmin({ nome, email, senha });
      
      showAlert('Cadastro realizado com sucesso! Redirecionando...', 'success');
      
      setTimeout(() => {
        navigation.navigate('Login');
      }, 2000);

    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao cadastrar';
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

            <Text style={[styles.title, darkMode && styles.titleDark]}>Criar Conta</Text>
            <Text style={[styles.subtitle, darkMode && styles.subtitleDark]}>
              Preencha os dados de Administrador
            </Text>

            {renderInput('user', 'Nome do Administrador', nome, setNome)}
            {renderInput('mail', 'Email Corporativo', email, setEmail)}
            {renderInput('lock', 'Senha', senha, setSenha, !showPassword, 
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Feather name={showPassword ? "eye" : "eye-off"} size={20} color={darkMode ? "#94A3B8" : "#64748B"} />
              </TouchableOpacity>
            )}

            {renderInput('lock', 'Confirmar Senha', confirmarSenha, setConfirmarSenha, !showConfirmPassword, 
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Feather name={showConfirmPassword ? "eye" : "eye-off"} size={20} color={darkMode ? "#94A3B8" : "#64748B"} />
              </TouchableOpacity>
            )}

            <TouchableOpacity 
              style={styles.button} 
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>CADASTRAR</Text>}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.linkButton} 
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={[styles.linkText, darkMode && styles.subtitleDark]}>
                Já tem uma conta? <Text style={styles.linkTextBold}>Faça Login</Text>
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