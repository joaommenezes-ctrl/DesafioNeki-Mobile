import React from 'react';
import { Modal as RNModal, View, Text, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { styles } from './style';
interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
}
export const DeleteModal = ({ isOpen, onClose, onConfirm, itemName }: DeleteModalProps) => {
  const { darkMode } = useTheme();
  return (
    <RNModal visible={isOpen} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.alertBox, darkMode && styles.alertBoxDark]}>
          <View style={styles.iconContainer}>
            <Feather name="alert-triangle" size={40} color="#FF4D4D" />
          </View>
          
          <Text style={[styles.title, darkMode && styles.textWhite]}>Excluir Evento?</Text>
          <Text style={[styles.message, darkMode && styles.textGray]}>
            Tem a certeza que deseja remover "{itemName}"? Esta ação não pode ser desfeita.
          </Text>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.btnCancel} onPress={onClose}>
              <Text style={styles.btnTextCancel}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.btnDelete} onPress={onConfirm}>
              <Text style={styles.btnTextDelete}>Sim, excluir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </RNModal>
  );
};