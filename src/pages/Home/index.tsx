import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, Text, FlatList, Image, TouchableOpacity, 
  ActivityIndicator, TextInput, ListRenderItemInfo
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibraryAsync, requestMediaLibraryPermissionsAsync } from 'expo-image-picker';

import { eventoService } from '../../services/eventoService';
import { EventoData } from '../../types/types';
import { getUserById } from '../../services/authService';
import { useTheme } from '../../hooks/useTheme';
import { NavigationProp } from '../../types/navigation';
import { Navbar } from '../../components/NavBar';
import { Modal } from '../../components/Modal'; 
import { DeleteModal } from '../../components/DeleteModal';
import { EventModal } from '../../components/EventModal'; 
import { ModalAlert } from '../../components/ModalAlert';
import { styles } from './style';

const useEventoManager = (
  onDataLoaded: () => void,
  showAlert: (message: string, type: 'success' | 'error') => void
) => {
  const emptyEvent: EventoData = {
    name: '', date: '', time: '', location: '', imageUrl: ''
  };

  const [eventoAtual, setEventoAtual] = useState<EventoData>(emptyEvent);
  const [tipoModal, setTipoModal] = useState<'add' | 'edit'>('add');

  const salvarEvento = async () => {
    if (!eventoAtual.name || !eventoAtual.date) {
      showAlert("Preencha os campos obrigatórios.", 'error');
      return;
    }

    try {
      if (tipoModal === 'add') {
        await eventoService.criar(eventoAtual);
        showAlert("Evento criado com sucesso!", 'success');
      } else if (eventoAtual.id) {
        await eventoService.atualizar(eventoAtual.id, eventoAtual);
        showAlert("Evento atualizado com sucesso!", 'success');
      }
      onDataLoaded();
    } catch (error) {
      console.error(error);
      showAlert("Erro ao processar requisição.", 'error');
    }
  };

  const deletarEvento = async () => {
    if (!eventoAtual.id) return;
    try {
      await eventoService.deletar(eventoAtual.id);
      showAlert("Evento excluído com sucesso.", 'success');
      onDataLoaded();
    } catch (error) {
      console.error(error);
      showAlert("Não foi possível excluir o evento.", 'error');
    }
  };

  const pickImage = async () => {
    const { status } = await requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      showAlert('Precisamos de permissão para acessar a galeria.', 'error');
      return;
    }

    let result = await launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets?.[0]?.base64) {
      const base64Img = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setEventoAtual(prev => ({ ...prev, imageUrl: base64Img }));
    }
  };

  return {
    eventoAtual,
    setEventoAtual,
    tipoModal,
    setTipoModal,
    salvarEvento,
    deletarEvento,
    pickImage,
    emptyEvent
  };
};

const ImageDefault = require('../../assets/imageDefault.jpg'); 

interface EventoCardProps {
  item: EventoData;
  darkMode: boolean;
  onPress: (item: EventoData) => void;
  onEdit: (item: EventoData) => void;
  onDelete: (item: EventoData) => void;
}

const EventoCard = ({ item, darkMode, onPress, onEdit, onDelete }: EventoCardProps) => (
  <TouchableOpacity 
    style={[styles.card, darkMode && styles.cardDark]} 
    activeOpacity={0.9}
    onPress={() => onPress(item)}
  >
    <Image 
      source={item.imageUrl ? { uri: item.imageUrl } : ImageDefault} 
      style={styles.cardImage} 
    />
    
    <View style={styles.cardContent}>
      <Text style={[styles.cardTitle, darkMode && styles.textWhite]} numberOfLines={1}>
          {item.name}
      </Text>
      
      <View style={styles.infoRow}>
        <Feather name="calendar" size={14} color={darkMode ? '#94A3B8' : '#106EBE'} />
        <Text style={[styles.cardText, darkMode && styles.textGray]}>{item.date}</Text>
      </View>

      <View style={styles.infoRow}>
        <Feather name="clock" size={14} color={darkMode ? '#94A3B8' : '#106EBE'} />
        <Text style={[styles.cardText, darkMode && styles.textGray]}>{item.time}</Text>
      </View>

      <View style={styles.infoRow}>
        <Feather name="map-pin" size={14} color={darkMode ? '#94A3B8' : '#106EBE'} />
        <Text style={[styles.cardText, darkMode && styles.textGray]} numberOfLines={1}>
          {item.location}
        </Text>
      </View>

      <View style={styles.cardActionsContainer}>
          <TouchableOpacity 
              style={[styles.actionBtn, styles.editBtn]} 
              onPress={() => onEdit(item)}
          >
              <Feather name="edit-2" size={18} color="#106EBE" />
          </TouchableOpacity>

          <TouchableOpacity 
              style={[styles.actionBtn, styles.deleteBtn]} 
              onPress={() => onDelete(item)}
          >
              <Feather name="trash-2" size={18} color="#FF4D4D" />
          </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
);

interface EventModalContentProps {
  darkMode: boolean;
  tipoModal: 'add' | 'edit';
  eventoAtual: EventoData;
  setEventoAtual: React.Dispatch<React.SetStateAction<EventoData>>;
  pickImage: () => void;
  salvarEvento: () => void;
}

const EventModalContent: React.FC<EventModalContentProps> = ({ darkMode, tipoModal, eventoAtual, setEventoAtual, pickImage, salvarEvento }) => (
  <>
    <View style={styles.inputGroup}>
      <Text style={[styles.label, darkMode && styles.textGray]}>Nome do Evento</Text>
      <TextInput 
        style={[
          styles.input, 
          styles.input, 
          darkMode && styles.inputDark,
          tipoModal === 'edit' && { opacity: 0.6, backgroundColor: darkMode ? '#1e293b' : '#f1f5f9' }
        ]} 
        value={eventoAtual.name} 
        onChangeText={(t) => setEventoAtual(prev => ({...prev, name: t}))}
        placeholderTextColor="#94A3B8"
        editable={tipoModal === 'add'}
      />
    </View>

    <View style={{flexDirection: 'row', gap: 10}}>
      <View style={[styles.inputGroup, {flex: 1}]}>
        <Text style={[styles.label, darkMode && styles.textGray]}>Data</Text>
        <TextInput 
          style={[styles.input, darkMode && styles.inputDark]} 
          value={eventoAtual.date} 
          onChangeText={(t) => setEventoAtual(prev => ({...prev, date: t}))}
          placeholder="AAAA-MM-DD"
          placeholderTextColor="#94A3B8"
        />
      </View>
      <View style={[styles.inputGroup, {flex: 1}]}>
        <Text style={[styles.label, darkMode && styles.textGray]}>Hora</Text>
        <TextInput 
          style={[styles.input, darkMode && styles.inputDark]} 
          value={eventoAtual.time} 
          onChangeText={(t) => setEventoAtual(prev => ({...prev, time: t}))}
          placeholder="HH:MM"
          placeholderTextColor="#94A3B8"
        />
      </View>
    </View>

    <View style={styles.inputGroup}>
      <Text style={[styles.label, darkMode && styles.textGray]}>Localização</Text>
      <TextInput 
        style={[styles.input, darkMode && styles.inputDark]} 
        value={eventoAtual.location} 
        onChangeText={(t) => setEventoAtual(prev => ({...prev, location: t}))}
        placeholderTextColor="#94A3B8"
      />
    </View>
    
    <View style={styles.inputGroup}>
      <Text style={[styles.label, darkMode && styles.textGray]}>Imagem</Text>
      
      {tipoModal === 'add' && (
        <TouchableOpacity 
          onPress={pickImage} 
          style={{
            backgroundColor: darkMode ? '#334155' : '#e2e8f0',
            padding: 12,
            borderRadius: 8,
            alignItems: 'center',
            marginBottom: 10
          }}
        >
          <Text style={{ color: darkMode ? '#fff' : '#475569', fontWeight: '600' }}>
            <Feather name="image" size={16} /> Selecionar da Galeria
          </Text>
        </TouchableOpacity>
      )}

      {eventoAtual.imageUrl ? (
        <Image 
          source={{ uri: eventoAtual.imageUrl }} 
          style={{ 
            width: '100%', 
            height: 150, 
            borderRadius: 8, 
            marginTop: 4,
            opacity: tipoModal === 'edit' ? 0.8 : 1 
          }} 
          resizeMode="cover"
        />
      ) : (
        <Text style={{ color: '#94A3B8', fontStyle: 'italic', fontSize: 12 }}>
          Nenhuma imagem selecionada
        </Text>
      )}
    </View>

    <TouchableOpacity style={styles.submitBtn} onPress={salvarEvento}>
      <Text style={styles.submitBtnText}>
        {tipoModal === 'add' ? 'CRIAR EVENTO' : 'SALVAR ALTERAÇÕES'}
      </Text>
    </TouchableOpacity>
  </>
);

export const Home = () => {
  const navigation = useNavigation<NavigationProp>();
  const { darkMode } = useTheme(); 
  const [nomeUsuario, setNomeUsuario] = useState<string>('');
  const [eventos, setEventos] = useState<EventoData[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [deleteVisible, setDeleteVisible] = useState<boolean>(false);
  const [viewVisible, setViewVisible] = useState<boolean>(false);

  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    message: string;
    type: 'success' | 'error';
  }>({
    visible: false,
    message: '',
    type: 'success'
  });

  const showAlert = useCallback((message: string, type: 'success' | 'error') => {
    setAlertConfig({ visible: true, message, type });
  }, []);

  const carregarDados = useCallback(async () => {
    try {
      setCarregando(true);
      const idUsuario = await AsyncStorage.getItem('userId');
      if (idUsuario) {
        const usuario = await getUserById(idUsuario);
        setNomeUsuario(usuario.name || 'Usuário');
      }
      const dados = await eventoService.listar();
      setEventos(dados);
    } catch (error) {
      console.error(error);
      showAlert('Falha ao conectar com a API.', 'error');
    } finally {
      setCarregando(false);
    }
  }, [showAlert]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const {
    eventoAtual,
    setEventoAtual,
    tipoModal,
    setTipoModal,
    salvarEvento: handleSaveEvento,
    deletarEvento: handleDeleteEvento,
    pickImage,
    emptyEvent
  } = useEventoManager(() => {
    setModalVisible(false);
    carregarDados();
  }, showAlert);

  const fazerLogout = useCallback(async () => {
    await AsyncStorage.clear();
    navigation.replace('Login');
  }, [navigation]);
  
  const handleEdit = useCallback((item: EventoData) => {
    setEventoAtual(item);
    setTipoModal('edit');
    setModalVisible(true);
  }, []);

  const handleDelete = useCallback((item: EventoData) => {
    setEventoAtual(item);
    setDeleteVisible(true);
  }, []);

  const handleView = useCallback((item: EventoData) => {
    setEventoAtual(item);
    setViewVisible(true);
  }, []);

  const onDeleteConfirm = useCallback(async () => {
    await handleDeleteEvento();
    setDeleteVisible(false);
  }, [handleDeleteEvento]);

  const salvarEvento = useCallback(async () => {
    await handleSaveEvento();
    setModalVisible(false);
  }, [handleSaveEvento]);

  const handleAdd = useCallback(() => { 
    setEventoAtual(emptyEvent); 
    setTipoModal('add'); 
    setModalVisible(true); 
  }, [emptyEvent]);

  const renderItem = useCallback(({ item }: ListRenderItemInfo<EventoData>) => (
    <EventoCard 
      item={item} 
      darkMode={darkMode} 
      onPress={handleView}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  ), [darkMode, handleView, handleEdit, handleDelete]);

  const ListEmpty = useCallback(() => (
    <Text style={{textAlign: 'center', color: '#94A3B8', marginTop: 40}}>
      Nenhum evento na lista.
    </Text>
  ), []);

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.containerDark]}>
      <Navbar onLogout={fazerLogout} />

      <View style={styles.contentContainer}>
        <View style={styles.welcomeSection}>
          <Text style={[styles.welcomeText, darkMode && styles.textGray]}>Olá,</Text>
          <Text style={[styles.welcomeTextBold, darkMode && styles.textWhite]}>{nomeUsuario}</Text>
        </View>
        
        <View style={styles.headerRow}>
            <Text style={[styles.pageTitle, darkMode && styles.textWhite]}>Painel de Eventos</Text>
        </View>

        {carregando ? (
            <ActivityIndicator size="large" color="#106EBE" style={{ marginTop: 50 }} />
        ) : (
            <FlatList
              data={eventos}
              keyExtractor={(item, index) => item.id?.toString() || index.toString()}
              renderItem={renderItem}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={ListEmpty}
            />
        )}
      </View>

      <TouchableOpacity 
        style={styles.fab} 
        onPress={handleAdd}
      >
        <Feather name="plus" size={30} color="#FFF" />
      </TouchableOpacity>

      <EventModal 
        isOpen={viewVisible} 
        onClose={() => setViewVisible(false)} 
        evento={eventoAtual} 
      />
      
      <DeleteModal 
        isOpen={deleteVisible} 
        onClose={() => setDeleteVisible(false)} 
        onConfirm={onDeleteConfirm} 
        itemName={eventoAtual.name} 
      />
      
      <Modal 
        isOpen={modalVisible} 
        onClose={() => setModalVisible(false)} 
        title={tipoModal === 'add' ? 'Novo Evento' : 'Editar Evento'}
      >
        <EventModalContent 
          darkMode={darkMode} 
          tipoModal={tipoModal} 
          eventoAtual={eventoAtual} 
          setEventoAtual={setEventoAtual} 
          pickImage={pickImage} 
          salvarEvento={salvarEvento} 
        />
      </Modal>

      {alertConfig.visible && (
        <ModalAlert 
          message={alertConfig.message} 
          type={alertConfig.type} 
          onClose={() => setAlertConfig(prev => ({...prev, visible: false}))} 
        />
      )}
    </SafeAreaView>
  );
};