export type UserRole = 'user' | 'admin';

export type AuthProvider = 'email' | 'google';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  provider?: AuthProvider;
  avatarUrl?: string;
  createdAt: string;
}

export interface SignInCredentials {
  email: string;
  password: string;
}

export interface SignUpPayload {
  username: string;
  email: string;
  password: string;
}
