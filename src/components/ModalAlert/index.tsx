import React, { useEffect, useRef } from 'react';
import { Animated, Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { styles } from './style';

interface ModalAlertProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

export const ModalAlert = ({ message, type, onClose }: ModalAlertProps) => {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const backgroundColor = type === 'success' ? '#10b981' : '#ef4444';

  return (
    <Animated.View 
      style={[
        styles.alertContainer, 
        { 
          backgroundColor, 
          transform: [{ translateY }], 
          opacity 
        }
      ]}
    >
      <Icon 
        name={type === 'success' ? 'check-circle' : 'alert-circle'} 
        size={22} 
        color="#fff" 
      />
      <Text style={styles.messageText}>{message}</Text>
      <TouchableOpacity 
        style={styles.closeButton} 
        onPress={onClose} 
        activeOpacity={0.7}
      >
        <Icon name="x" size={18} color="#fff" />
      </TouchableOpacity>
    </Animated.View>
  );
};