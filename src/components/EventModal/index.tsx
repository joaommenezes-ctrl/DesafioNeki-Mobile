import React from 'react';
import { Modal, View, Text, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { EventoData } from '../../types/types';
import { styles } from './style';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  evento: Partial<EventoData>;
}

export const EventModal = ({ isOpen, onClose, evento }: EventModalProps) => {
  if (!isOpen) return null;

  const isEventoPassado = () => {
    if (!evento.date || !evento.time) return false;
    const agora = new Date();
    const dataString = `${evento.date}T${evento.time.length === 5 ? evento.time + ':00' : evento.time}`;
    const dataEvento = new Date(dataString);
    return dataEvento < agora;
  };

  const passado = isEventoPassado();

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          
          <View style={styles.imageContainer}>
             {evento.imageUrl ? (
                <Image source={{ uri: evento.imageUrl }} style={styles.modalImage} />
             ) : (
                <View style={styles.placeholderImage}>
                   <Feather name="image" size={40} color="#CBD5E1" />
                </View>
             )}
          </View>

          <View style={styles.content}>
            <View style={styles.headerGroup}>
                <Text style={styles.label}>Nome do Evento</Text>
                <Text style={styles.title}>{evento.name || 'Sem nome'}</Text>
            </View>

            <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                    <Text style={styles.label}>
                        <Feather name="calendar" size={14} /> Data e Horário
                    </Text>
                    <Text style={styles.value}>
                        {evento.date} às {evento.time?.substring(0, 5)} <Feather name="clock" size={14} />
                    </Text>
                </View>

                <View style={styles.infoItem}>
                    <Text style={styles.label}>
                        <Feather name="map-pin" size={14} /> Localização
                    </Text>
                    <Text style={styles.value}>{evento.location || 'Não informado'}</Text>
                </View>
            </View>

            {passado && (
                <View style={styles.statusBadge}>
                    <Feather name="check-circle" size={20} color="#15803d" />
                    <Text style={styles.statusText}>Evento Concluído</Text>
                </View>
            )}

            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeButtonText}>Fechar Detalhes</Text>
            </TouchableOpacity>

          </View>
        </View>
      </View>
    </Modal>
  );
};