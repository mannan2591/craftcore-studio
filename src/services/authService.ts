import type { User as SupabaseUser } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import type {
  AuthUser,
  SignInCredentials,
  SignUpPayload,
  UserRole,
} from '../types/auth';
import {
  isOwnerAccount,
  normalizeEmail,
  OWNER_EMAIL,
  roleService,
} from './roleService';
import { userDirectoryService } from './userDirectoryService';

interface StoredAccount extends AuthUser {
  password: string;
}

const USERS_STORAGE_KEY = 'craftcore_studio_users_v2';
const SESSION_STORAGE_KEY = 'craftcore_studio_session_v2';

// Clear any legacy v1 keys so everything starts cleanly from zero
try {
  localStorage.removeItem('craftcore_studio_users_v1');
  localStorage.removeItem('craftcore_studio_session_v1');
} catch {
  // Ignore storage errors
}

const SEEDED_ACCOUNTS: StoredAccount[] = [
  {
    id: 'usr-admin-01',
    username: 'CraftCoreAdmin',
    email: 'admin@craftcore.studio',
    password: 'CraftAdmin123!',
    role: 'admin',
    provider: 'email',
    createdAt: '2026-12-03T00:00:00Z',
  },
  {
    id: 'usr-player-01',
    username: 'SteveBuilder',
    email: 'player@craftcore.studio',
    password: 'Minecraft123!',
    role: 'user',
    provider: 'email',
    createdAt: '2026-12-03T00:00:00Z',
  },
];

export const DEMO_ACCOUNTS = {
  admin: {
    email: SEEDED_ACCOUNTS[0].email,
    password: SEEDED_ACCOUNTS[0].password,
    username: SEEDED_ACCOUNTS[0].username,
  },
  user: {
    email: SEEDED_ACCOUNTS[1].email,
    password: SEEDED_ACCOUNTS[1].password,
    username: SEEDED_ACCOUNTS[1].username,
  },
};

export function getConfiguredAdminEmails(): string[] {
  const raw = (import.meta.env.ADMIN_EMAILS as string | undefined) || '';
  const list = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  for (const builtIn of [OWNER_EMAIL, 'realashikhu@gmail.com']) {
    if (!list.includes(builtIn)) {
      list.unshift(builtIn);
    }
  }
  return list;
}

function resolveRoleForEmail(
  email: string,
  fallbackRole: UserRole = 'user',
  sbUser?: SupabaseUser,
): UserRole {
  const normalized = normalizeEmail(email);
  if (isOwnerAccount(normalized)) return 'owner';

  const assigned = roleService.getAssignedRoleForEmail(normalized);
  if (assigned) return assigned;

  const appRole = sbUser?.app_metadata?.role as string | undefined;
  const userRole = sbUser?.user_metadata?.role as string | undefined;
  if (appRole === 'admin' || userRole === 'admin') return 'admin';

  if (normalized && getConfiguredAdminEmails().includes(normalized)) {
    return 'admin';
  }

  return fallbackRole === 'owner' ? 'admin' : fallbackRole;
}

function mapSupabaseUser(sbUser: SupabaseUser): AuthUser {
  const meta = sbUser.user_metadata ?? {};
  const email = sbUser.email ?? '';
  const fallbackName = email.split('@')[0] || 'Player';
  const username =
    (meta.username as string | undefined) ||
    (meta.full_name as string | undefined) ||
    (meta.name as string | undefined) ||
    fallbackName;

  const provider =
    sbUser.app_metadata?.provider === 'google' ? 'google' : 'email';

  return {
    id: sbUser.id,
    username,
    email,
    role: resolveRoleForEmail(email, 'user', sbUser),
    provider,
    avatarUrl: (meta.avatar_url as string | undefined) || (meta.picture as string | undefined),
    createdAt: sbUser.created_at || new Date().toISOString(),
  };
}

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(SEEDED_ACCOUNTS));
      return SEEDED_ACCOUNTS;
    }
    const parsed = JSON.parse(raw) as StoredAccount[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(SEEDED_ACCOUNTS));
      return SEEDED_ACCOUNTS;
    }
    return parsed;
  } catch {
    return SEEDED_ACCOUNTS;
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

function toPublicUser(account: StoredAccount): AuthUser {
  return {
    id: account.id,
    username: account.username,
    email: account.email,
    role: resolveRoleForEmail(account.email, account.role),
    provider: account.provider ?? 'email',
    avatarUrl: account.avatarUrl,
    createdAt: account.createdAt,
  };
}

export function getSavedSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed?.id || !parsed?.email) return null;
    return {
      ...parsed,
      role: resolveRoleForEmail(parsed.email, parsed.role),
    };
  } catch {
    return null;
  }
}

function saveSession(user: AuthUser | null): void {
  try {
    if (!user) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      userDirectoryService.recordSignedInUser(user);
    }
  } catch {
    // Ignore storage errors
  }
}

export const authService = {
  isSupabaseReady(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  async getActiveSession(): Promise<AuthUser | null> {
    if (supabase) {
      const { data, error } = await supabase.auth.getSession();
      if (!error && data.session?.user) {
        const mapped = mapSupabaseUser(data.session.user);
        if (!isOwnerAccount(mapped.email)) {
          const dbRole = await userDirectoryService.fetchSupabaseRole(mapped.id);
          if (dbRole && dbRole !== 'owner') {
            mapped.role = dbRole;
          }
        }
        saveSession(mapped);
        return mapped;
      }
      return null;
    }
    return getSavedSession();
  },

  subscribeToAuthChanges(callback: (user: AuthUser | null) => void): () => void {
    if (!supabase) return () => {};
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const mapped = mapSupabaseUser(session.user);
        saveSession(mapped);
        callback(mapped);
      } else {
        saveSession(null);
        callback(null);
      }
    });
    return () => subscription.unsubscribe();
  },

  async signInWithGoogle(): Promise<{ redirected: boolean }> {
    if (!supabase) {
      throw new Error(
        'Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_ANON_KEY in .env (see .env.example) to enable live Google Login.',
      );
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    return { redirected: true };
  },

  async signIn(credentials: SignInCredentials): Promise<AuthUser> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    if (!email || !password) {
      throw new Error('Please enter both your email and password.');
    }

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.user) {
        throw new Error(error?.message || 'Unable to sign in with Supabase.');
      }
      const mapped = mapSupabaseUser(data.user);
      if (!isOwnerAccount(mapped.email)) {
        const dbRole = await userDirectoryService.fetchSupabaseRole(mapped.id);
        if (dbRole && dbRole !== 'owner') {
          mapped.role = dbRole;
        }
      }
      saveSession(mapped);
      return mapped;
    }

    const accounts = readAccounts();
    const match = accounts.find(
      (acc) => acc.email.toLowerCase() === email && acc.password === password,
    );

    if (!match) {
      throw new Error('Invalid email or password. Try a demo account or sign up.');
    }

    const publicUser = toPublicUser(match);
    saveSession(publicUser);
    return publicUser;
  },

  async signUp(payload: SignUpPayload): Promise<AuthUser> {
    const username = payload.username.trim();
    const email = payload.email.trim().toLowerCase();
    const password = payload.password;

    if (username.length < 3) {
      throw new Error('Username must be at least 3 characters.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            role: 'user',
          },
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) {
        throw new Error(error.message);
      }
      if (!data.user) {
        throw new Error('Account created! Please check your email to confirm your address.');
      }
      if (!data.session) {
        throw new Error(
          'Account created! Check your inbox to confirm your email before signing in.',
        );
      }
      const mapped = mapSupabaseUser(data.user);
      if (!isOwnerAccount(mapped.email)) {
        const dbRole = await userDirectoryService.fetchSupabaseRole(mapped.id);
        if (dbRole && dbRole !== 'owner') {
          mapped.role = dbRole;
        }
      }
      saveSession(mapped);
      return mapped;
    }

    const accounts = readAccounts();
    if (accounts.some((acc) => acc.email.toLowerCase() === email)) {
      throw new Error('An account with that email already exists. Please sign in.');
    }
    if (accounts.some((acc) => acc.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('That Minecraft handle / username is already taken.');
    }

    const newAccount: StoredAccount = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      username,
      email,
      password,
      role: 'user',
      provider: 'email',
      createdAt: new Date().toISOString(),
    };

    writeAccounts([newAccount, ...accounts]);
    const publicUser = toPublicUser(newAccount);
    saveSession(publicUser);
    return publicUser;
  },

  listKnownAccounts(): Array<{
    id: string;
    email: string;
    username: string;
    provider: string;
    createdAt: string;
  }> {
    return readAccounts().map((acc) => ({
      id: acc.id,
      email: acc.email,
      username: acc.username,
      provider: acc.provider ?? 'email',
      createdAt: acc.createdAt,
    }));
  },

  async signOut(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut();
    }
    saveSession(null);
  },
};
