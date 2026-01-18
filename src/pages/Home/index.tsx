import { useEffect, useState, useCallback } from 'react';
import { 
  View, Text, FlatList, Image, TouchableOpacity, 
  ActivityIndicator, TextInput, ListRenderItemInfo,
  ImageSourcePropType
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

const ImageDefault: ImageSourcePropType = require('../../assets/imageDefault.jpg'); 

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

const getDateInfo = (dateString: string | undefined) => {
  if (!dateString) return { day: '--', month: '---', year: '----' };
  const meses = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const parts = dateString.split('-'); 
  const year = parts[0];
  const day = parts[2];
  const monthIndex = Number.parseInt(parts[1]) - 1;
  const month = meses[monthIndex];
  return { day, month, year };
};

const EventDateBox = ({ date, darkMode }: { date: string | undefined; darkMode: boolean }) => {
  const { day, month, year } = getDateInfo(date);
  return (
    <View style={[styles.dateBox, darkMode && styles.dateBoxDark]}>
      <Text style={[styles.dateDay, darkMode && styles.dateDayDark]}>{day}</Text>
      <Text style={[styles.dateMonth, darkMode && styles.textGray]}>{month}</Text>
      <Text style={[styles.dateYear, darkMode && styles.textGray]}>{year}</Text>
    </View>
  );
};

interface EventActionButtonsProps {
  item: EventoData;
  darkMode: boolean;
  onEdit: (item: EventoData) => void;
  onDelete: (item: EventoData) => void;
}

const EventActionButtons = ({ item, darkMode, onEdit, onDelete }: EventActionButtonsProps) => {
  const editColor = darkMode ? "#60a5fa" : "#106EBE";
  const deleteColor = darkMode ? "#f87171" : "#FF4D4D";
  
  return (
    <View style={[styles.cardActionsContainer, darkMode && styles.cardActionsContainerDark]}>
      <TouchableOpacity 
          style={[styles.actionBtn, darkMode ? styles.editBtnDark : styles.editBtn]} 
          onPress={() => onEdit(item)}
      >
        <Feather name="edit-2" size={18} color={editColor} />
      </TouchableOpacity>

      <TouchableOpacity 
          style={[styles.actionBtn, darkMode ? styles.deleteBtnDark : styles.deleteBtn]} 
          onPress={() => onDelete(item)}
      >
        <Feather name="trash-2" size={18} color={deleteColor} />
      </TouchableOpacity>
    </View>
  );
};

interface EventoCardProps {
  item: EventoData;
  darkMode: boolean;
  onPress: (item: EventoData) => void;
  onEdit: (item: EventoData) => void;
  onDelete: (item: EventoData) => void;
}

const EventoCard = ({ item, darkMode, onPress, onEdit, onDelete }: EventoCardProps) => {
  const iconColor = darkMode ? '#94A3B8' : '#106EBE';
  const textStyle = [styles.cardText, darkMode && styles.textGray];
  const titleStyle = [styles.cardTitle, darkMode && styles.textWhite];

  return (
    <TouchableOpacity 
      style={[styles.card, darkMode && styles.cardDark]} 
      activeOpacity={0.9}
      onPress={() => onPress(item)}
    >
      <Image 
        source={item.imageUrl ? { uri: item.imageUrl } : ImageDefault} 
        style={styles.cardImage} 
      />
      
      <View style={styles.cardBody}>
        <EventDateBox date={item.date} darkMode={darkMode} />
        
        <View style={styles.cardContentColumn}>
          <Text style={titleStyle} numberOfLines={1}>
              {item.name}
          </Text>
          
          <View style={styles.infoRow}>
            <Feather name="clock" size={14} color={iconColor} />
            <Text style={textStyle}>{item.time}</Text>
          </View>

          <View style={styles.infoRow}>
            <Feather name="map-pin" size={14} color={iconColor} />
            <Text style={textStyle} numberOfLines={1}>
              {item.location}
            </Text>
          </View>

          <EventActionButtons 
            item={item} 
            darkMode={darkMode} 
            onEdit={onEdit} 
            onDelete={onDelete} 
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

interface EventInputProps {
  label: string;
  value: string;
  onChange: (t: string) => void;
  darkMode: boolean;
  placeholder?: string;
  half?: boolean;
  editable?: boolean;
}

const EventInput = ({ label, value, onChange, darkMode, placeholder, half, editable = true }: EventInputProps) => (
  <View style={[styles.inputGroup, half && { flex: 1 }]}>
    <Text style={[styles.label, darkMode && styles.textGray]}>{label}</Text>
    <TextInput 
      style={[
        styles.input, 
        darkMode && styles.inputDark,
        !editable && { opacity: 0.6, backgroundColor: darkMode ? '#1e293b' : '#f1f5f9' }
      ]} 
      value={value} 
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
      editable={editable}
    />
  </View>
);

interface EventImageAreaProps {
  darkMode: boolean;
  tipoModal: 'add' | 'edit';
  imageUrl?: string;
  pickImage: () => void;
}

const EventImageArea = ({ darkMode, tipoModal, imageUrl, pickImage }: EventImageAreaProps) => (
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

    {imageUrl ? (
      <Image 
        source={{ uri: imageUrl }} 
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
);

interface EventModalContentProps {
  darkMode: boolean;
  tipoModal: 'add' | 'edit';
  eventoAtual: EventoData;
  setEventoAtual: React.Dispatch<React.SetStateAction<EventoData>>;
  pickImage: () => void;
  salvarEvento: () => void;
}

const EventModalContent: React.FC<EventModalContentProps> = ({ 
  darkMode, tipoModal, eventoAtual, setEventoAtual, pickImage, salvarEvento 
}) => {
  const update = (field: keyof EventoData) => (t: string) => setEventoAtual(p => ({...p, [field]: t}));

  return (
    <>
      <EventInput 
        label="Nome do Evento" 
        value={eventoAtual.name} 
        onChange={update('name')} 
        darkMode={darkMode} 
        editable={tipoModal === 'add'} 
      />

      <View style={{flexDirection: 'row', gap: 10}}>
        <EventInput 
          label="Data" 
          value={eventoAtual.date} 
          onChange={update('date')} 
          darkMode={darkMode} 
          placeholder="AAAA-MM-DD" 
          half 
        />
        <EventInput 
          label="Hora" 
          value={eventoAtual.time} 
          onChange={update('time')} 
          darkMode={darkMode} 
          placeholder="HH:MM" 
          half 
        />
      </View>

      <EventInput 
        label="Localização" 
        value={eventoAtual.location} 
        onChange={update('location')} 
        darkMode={darkMode} 
      />
      
      <EventImageArea 
        darkMode={darkMode} 
        tipoModal={tipoModal} 
        imageUrl={eventoAtual.imageUrl} 
        pickImage={pickImage} 
      />

      <TouchableOpacity style={styles.submitBtn} onPress={salvarEvento}>
        <Text style={styles.submitBtnText}>
          {tipoModal === 'add' ? 'CRIAR EVENTO' : 'SALVAR ALTERAÇÕES'}
        </Text>
      </TouchableOpacity>
    </>
  );
};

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
    eventoAtual, setEventoAtual, tipoModal, setTipoModal,
    salvarEvento, deletarEvento, pickImage, emptyEvent
  } = useEventoManager(() => {
    setModalVisible(false);
    carregarDados();
  }, showAlert);

  const handleAction = useCallback((type: 'view' | 'edit' | 'delete' | 'add', item?: EventoData) => {
    if (type === 'add') {
      setEventoAtual(emptyEvent);
      setTipoModal('add');
      setModalVisible(true);
      return;
    }
    
    if (item) {
      setEventoAtual(item);
      if (type === 'view') setViewVisible(true);
      if (type === 'edit') {
        setTipoModal('edit');
        setModalVisible(true);
      }
      if (type === 'delete') setDeleteVisible(true);
    }
  }, [emptyEvent, setEventoAtual, setTipoModal]);

  const renderItem = useCallback(({ item }: ListRenderItemInfo<EventoData>) => (
    <EventoCard 
      item={item} 
      darkMode={darkMode} 
      onPress={(i) => handleAction('view', i)}
      onEdit={(i) => handleAction('edit', i)}
      onDelete={(i) => handleAction('delete', i)}
    />
  ), [darkMode, handleAction]);

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.containerDark]}>
      <Navbar onLogout={() => navigation.replace('Login')} />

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
              ListEmptyComponent={
                <Text style={{textAlign: 'center', color: '#94A3B8', marginTop: 40}}>
                  Nenhum evento na lista.
                </Text>
              }
            />
        )}
      </View>

      <TouchableOpacity style={styles.fab} onPress={() => handleAction('add')}>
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
        onConfirm={async () => {
          await deletarEvento();
          setDeleteVisible(false);
        }} 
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