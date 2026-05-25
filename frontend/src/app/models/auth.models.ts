export interface LoginRequest {
  userName: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: string;
  status: string;
}

export interface SignupRequest {
  userName: string;
  password: string;
  role: string;
  name: string;
  contactInfo: number;
  specialization?: string;
  email?: string;
}
