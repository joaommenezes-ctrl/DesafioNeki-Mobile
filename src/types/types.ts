export interface LoginDTO {
  email: string;
  senha: string; 
}

export interface LoginResponse {
  token: string;
  userId: number; 
}

export interface RegisterDTO {
  nome: string;
  email: string;
  senha: string;
}

export interface AdminData {
  id: number;
  name?: string;
  nome?: string;
  email: string;
}

export interface AuthResponse {
  message: string;
}

export interface EventoData {
  id?: number;
  name: string;
  date: string;
  time: string;
  location: string;
  imageUrl: string;
}
export interface EventoDTO {
  nome: string;
  data: string;
  hora: string;
  localizacao: string;
  imagem: string;
}