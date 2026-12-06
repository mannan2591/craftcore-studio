export type BuiltInRoleId =
  | 'owner'
  | 'admin'
  | 'moderator'
  | 'creator'
  | 'vip'
  | 'user';

export type UserRole = BuiltInRoleId | (string & {});

export type RoleBadgeColor =
  | 'amber'
  | 'sky'
  | 'indigo'
  | 'emerald'
  | 'rose'
  | 'slate';

export interface RolePermissions {
  accessAdmin: boolean;
  manageResources: boolean;
  manageVideos: boolean;
  manageCms: boolean;
  manageTheme: boolean;
  manageRoles: boolean;
}

export interface RoleDefinition {
  id: string;
  name: string;
  badgeColor: RoleBadgeColor;
  description: string;
  isSystem: boolean;
  permissions: RolePermissions;
}

export interface UserRoleAssignment {
  email: string;
  roleId: string;
  updatedAt: string;
  updatedBy: string;
}

export interface RoleState {
  roles: RoleDefinition[];
  assignments: UserRoleAssignment[];
}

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

export interface DirectoryUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  provider: AuthProvider;
  avatarUrl?: string;
  createdAt: string;
  lastSeenAt?: string;
  source: 'supabase' | 'local' | 'assignment';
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
