import { supabase } from '../lib/supabaseClient';
import type {
  AuthProvider,
  AuthUser,
  DirectoryUser,
  UserRoleAssignment,
} from '../types/auth';
import {
  isOwnerAccount,
  normalizeEmail,
  OWNER_EMAIL,
  roleService,
} from './roleService';

const DIRECTORY_STORAGE_KEY = 'craftcore_studio_directory_v1';

interface StoredDirectoryEntry {
  id: string;
  username: string;
  email: string;
  provider: AuthProvider;
  avatarUrl?: string;
  createdAt: string;
  lastSeenAt?: string;
}

const DEFAULT_DIRECTORY_ENTRIES: StoredDirectoryEntry[] = [
  {
    id: 'usr-owner-01',
    username: 'Mannan Melody',
    email: OWNER_EMAIL,
    provider: 'google',
    createdAt: '2026-12-04T00:00:00Z',
  },
  {
    id: 'usr-admin-ashik',
    username: 'realashikhu',
    email: 'realashikhu@gmail.com',
    provider: 'google',
    createdAt: '2026-12-06T00:00:00Z',
  },
  {
    id: 'usr-admin-01',
    username: 'CraftCoreAdmin',
    email: 'admin@craftcore.studio',
    provider: 'email',
    createdAt: '2026-12-03T00:00:00Z',
  },
  {
    id: 'usr-player-01',
    username: 'SteveBuilder',
    email: 'player@craftcore.studio',
    provider: 'email',
    createdAt: '2026-12-03T00:00:00Z',
  },
];

function readLocalDirectory(): StoredDirectoryEntry[] {
  try {
    const raw = localStorage.getItem(DIRECTORY_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        DIRECTORY_STORAGE_KEY,
        JSON.stringify(DEFAULT_DIRECTORY_ENTRIES),
      );
      return DEFAULT_DIRECTORY_ENTRIES;
    }
    const parsed = JSON.parse(raw) as StoredDirectoryEntry[];
    if (!Array.isArray(parsed)) return DEFAULT_DIRECTORY_ENTRIES;
    const byEmail = new Map<string, StoredDirectoryEntry>();
    for (const def of DEFAULT_DIRECTORY_ENTRIES) {
      byEmail.set(normalizeEmail(def.email), def);
    }
    for (const entry of parsed) {
      const email = normalizeEmail(entry?.email);
      if (!email) continue;
      byEmail.set(email, { ...entry, email });
    }
    return Array.from(byEmail.values());
  } catch {
    return DEFAULT_DIRECTORY_ENTRIES;
  }
}

function writeLocalDirectory(entries: StoredDirectoryEntry[]): void {
  try {
    localStorage.setItem(DIRECTORY_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage errors
  }
}

export const SUPABASE_USER_DIRECTORY_SQL = `-- Run once in Supabase SQL Editor to sync all Google & Email users across every device
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  username text,
  avatar_url text,
  provider text default 'email',
  role text not null default 'user',
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles selectable by staff or self" on public.profiles;
create policy "Profiles selectable by staff or self"
  on public.profiles for select
  using (
    auth.uid() = id
    or lower(auth.jwt() ->> 'email') in ('${OWNER_EMAIL}', 'realashikhu@gmail.com')
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('owner', 'admin', 'moderator', 'creator')
    )
  );

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile details" on public.profiles;
create policy "Users can update own profile details"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Only owner can edit any role" on public.profiles;
create policy "Only owner can edit any role"
  on public.profiles for update
  using (lower(auth.jwt() ->> 'email') = '${OWNER_EMAIL}');

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, username, avatar_url, provider, role)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'username', new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email'),
    case
      when lower(new.email) = '${OWNER_EMAIL}' then 'owner'
      when lower(new.email) = 'realashikhu@gmail.com' then 'admin'
      else 'user'
    end
  )
  on conflict (id) do update
    set email = excluded.email,
        username = coalesce(excluded.username, public.profiles.username),
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
        last_seen_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

-- Backfill all existing Supabase Auth users immediately
insert into public.profiles (id, email, username, avatar_url, provider, role, created_at)
select
  id,
  lower(email),
  coalesce(raw_user_meta_data ->> 'username', raw_user_meta_data ->> 'full_name', split_part(email, '@', 1)),
  coalesce(raw_user_meta_data ->> 'avatar_url', raw_user_meta_data ->> 'picture'),
  coalesce(raw_app_meta_data ->> 'provider', 'email'),
  case
    when lower(email) = '${OWNER_EMAIL}' then 'owner'
    when lower(email) = 'realashikhu@gmail.com' then 'admin'
    else 'user'
  end,
  created_at
from auth.users
on conflict (id) do nothing;`;

export const userDirectoryService = {
  recordSignedInUser(user: AuthUser): void {
    const email = normalizeEmail(user.email);
    if (!email) return;

    const current = readLocalDirectory();
    const existing = current.find((u) => u.email === email);
    const updated: StoredDirectoryEntry = {
      id: user.id || existing?.id || `usr-${Date.now()}`,
      username: user.username || existing?.username || email.split('@')[0],
      email,
      provider: user.provider ?? existing?.provider ?? 'email',
      avatarUrl: user.avatarUrl || existing?.avatarUrl,
      createdAt: existing?.createdAt || user.createdAt || new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    };

    const next = existing
      ? current.map((u) => (u.email === email ? updated : u))
      : [updated, ...current];
    writeLocalDirectory(next);

    // Best-effort sync to Supabase public.profiles if the table exists
    if (supabase && !user.id.startsWith('usr-')) {
      void supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            email,
            username: updated.username,
            avatar_url: updated.avatarUrl ?? null,
            provider: updated.provider,
            last_seen_at: updated.lastSeenAt,
          },
          { onConflict: 'id' },
        )
        .then(() => {
          // Silently ignore errors when profiles table has not been created yet
        });
    }
  },

  async fetchSupabaseRole(userId: string): Promise<string | null> {
    if (!supabase || !userId || userId.startsWith('usr-')) return null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle();
      if (error || !data || typeof data.role !== 'string') return null;
      return data.role;
    } catch {
      return null;
    }
  },

  async syncRoleToSupabase(
    actorEmail: string | undefined | null,
    targetEmail: string,
    roleId: string,
  ): Promise<void> {
    if (!supabase || !isOwnerAccount(actorEmail)) return;
    const email = normalizeEmail(targetEmail);
    if (!email || email === OWNER_EMAIL) return;
    try {
      await supabase
        .from('profiles')
        .update({ role: roleId })
        .eq('email', email);
    } catch {
      // Silently ignore if profiles table has not been created yet
    }
  },

  async listAllUsers(
    assignments: UserRoleAssignment[],
    localAccounts: Array<{
      id?: string;
      email: string;
      username: string;
      provider: string;
      createdAt?: string;
    }>,
    defaultAdminEmails: string[],
  ): Promise<{ users: DirectoryUser[]; supabaseProfilesReady: boolean }> {
    const byEmail = new Map<string, DirectoryUser>();

    const resolveEffectiveRole = (email: string, supabaseRole?: string): string => {
      if (isOwnerAccount(email)) return 'owner';
      const assigned = roleService.getAssignedRoleForEmail(email);
      if (assigned) return assigned;
      if (supabaseRole && supabaseRole !== 'owner') return supabaseRole;
      if (defaultAdminEmails.includes(email)) return 'admin';
      return 'user';
    };

    // 1. Seeded + previously signed-in users from local directory
    for (const entry of readLocalDirectory()) {
      const email = normalizeEmail(entry.email);
      if (!email) continue;
      byEmail.set(email, {
        id: entry.id,
        username: entry.username,
        email,
        role: resolveEffectiveRole(email),
        provider: entry.provider,
        avatarUrl: entry.avatarUrl,
        createdAt: entry.createdAt,
        lastSeenAt: entry.lastSeenAt,
        source: 'local',
      });
    }

    // 2. Local registered accounts
    for (const acc of localAccounts) {
      const email = normalizeEmail(acc.email);
      if (!email) continue;
      const existing = byEmail.get(email);
      byEmail.set(email, {
        id: acc.id || existing?.id || `local-${email}`,
        username: acc.username || existing?.username || email.split('@')[0],
        email,
        role: resolveEffectiveRole(email),
        provider: acc.provider === 'google' ? 'google' : 'email',
        avatarUrl: existing?.avatarUrl,
        createdAt: acc.createdAt || existing?.createdAt || new Date().toISOString(),
        lastSeenAt: existing?.lastSeenAt,
        source: 'local',
      });
    }

    // 3. Any manually assigned emails
    for (const assign of assignments) {
      const email = normalizeEmail(assign.email);
      if (!email) continue;
      const existing = byEmail.get(email);
      if (!existing) {
        byEmail.set(email, {
          id: `assigned-${email}`,
          username: email.split('@')[0],
          email,
          role: resolveEffectiveRole(email),
          provider: 'email',
          createdAt: assign.updatedAt,
          source: 'assignment',
        });
      } else {
        existing.role = resolveEffectiveRole(email);
      }
    }

    // 4. Live Supabase profiles table (when configured in Supabase SQL Editor)
    let supabaseProfilesReady = false;
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select(
            'id, email, username, avatar_url, provider, role, created_at, last_seen_at',
          )
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data)) {
          supabaseProfilesReady = true;
          for (const row of data) {
            const email = normalizeEmail(row.email as string);
            if (!email) continue;
            const roleFromDb =
              typeof row.role === 'string' ? row.role : undefined;
            byEmail.set(email, {
              id: String(row.id),
              username:
                (row.username as string | null) || email.split('@')[0],
              email,
              role: resolveEffectiveRole(email, roleFromDb),
              provider: row.provider === 'google' ? 'google' : 'email',
              avatarUrl: (row.avatar_url as string | null) || undefined,
              createdAt:
                (row.created_at as string | null) || new Date().toISOString(),
              lastSeenAt:
                (row.last_seen_at as string | null) || undefined,
              source: 'supabase',
            });
          }
        }
      } catch {
        // profiles table not created yet
      }
    }

    // Sort: Owner first, then Admins/staff, then Players alphabetically
    const rolePriority = (roleId: string): number => {
      if (roleId === 'owner') return 0;
      if (roleId === 'admin') return 1;
      if (roleId === 'moderator') return 2;
      if (roleId === 'creator') return 3;
      if (roleId === 'vip') return 4;
      if (roleId === 'user') return 6;
      return 5;
    };

    const users = Array.from(byEmail.values()).sort((a, b) => {
      const diff = rolePriority(a.role) - rolePriority(b.role);
      if (diff !== 0) return diff;
      return a.email.localeCompare(b.email);
    });

    return { users, supabaseProfilesReady };
  },
};
