import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  alertBox: {
    backgroundColor: '#FFF',
    width: '100%',
    maxWidth: 340,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 5
  },
  alertBoxDark: {
    backgroundColor: '#1E293B',
    borderColor: '#FF4D4D',
    borderWidth: 1
  },
  iconContainer: {
    backgroundColor: '#FFE5E5',
    padding: 15,
    borderRadius: 50,
    marginBottom: 16
  },
  title: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#1E293B', 
    marginBottom: 8 
  },
  message: { 
    fontSize: 16, 
    color: '#64748B', 
    textAlign: 'center', 
    marginBottom: 24 
  },
  textWhite: { 
    color: '#F8FAFC' 
  },
  textGray: { 
    color: '#94A3B8' 
  },
  actions: { 
    flexDirection: 'row', 
    gap: 12, 
    width: '100%' 
  },
  btnCancel: { 
    flex: 1, 
    padding: 14, 
    borderRadius: 8, 
    backgroundColor: '#E2E8F0', 
    alignItems: 'center' 
  },
  btnDelete: { 
    flex: 1, 
    padding: 14, 
    borderRadius: 8, 
    backgroundColor: '#FF4D4D', 
    alignItems: 'center' 
  },
  btnTextCancel: { 
    color: '#475569', 
    fontWeight: 'bold' 
  },
  btnTextDelete: { 
    color: '#FFF', 
    fontWeight: 'bold' 
  }
});