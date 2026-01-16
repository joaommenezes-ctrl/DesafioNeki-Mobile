import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Cadastro: undefined;
};

export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;