import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  alertContainer: {
    position: 'absolute',
    top: 50,
    width: '90%',
    alignSelf: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  messageText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  closeButton: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});