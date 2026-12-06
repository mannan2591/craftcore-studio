import type {
  AuthUser,
  RoleBadgeColor,
  RoleDefinition,
  RolePermissions,
  RoleState,
  UserRoleAssignment,
} from '../types/auth';

export const OWNER_EMAIL = 'mannanmelody@gmail.com';

const ROLES_STORAGE_KEY = 'craftcore_studio_roles_v1';

export function normalizeEmail(email?: string | null): string {
  return (email ?? '').trim().toLowerCase();
}

export function isOwnerAccount(email?: string | null): boolean {
  return normalizeEmail(email) === OWNER_EMAIL;
}

export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    id: 'owner',
    name: 'Owner',
    badgeColor: 'amber',
    description:
      'Founder account (mannanmelody@gmail.com) with full studio control and exclusive permission to create, edit, and assign roles.',
    isSystem: true,
    permissions: {
      accessAdmin: true,
      manageResources: true,
      manageVideos: true,
      manageCms: true,
      manageTheme: true,
      manageRoles: true,
    },
  },
  {
    id: 'admin',
    name: 'Admin',
    badgeColor: 'sky',
    description:
      'Full Admin Studio access for resources, videos, site text, reviews/FAQ, and theme branding. Cannot edit roles.',
    isSystem: true,
    permissions: {
      accessAdmin: true,
      manageResources: true,
      manageVideos: true,
      manageCms: true,
      manageTheme: true,
      manageRoles: false,
    },
  },
  {
    id: 'moderator',
    name: 'Moderator',
    badgeColor: 'indigo',
    description:
      'Can open Admin Studio to review, upload, and moderate catalog resources and YouTube showcase videos.',
    isSystem: true,
    permissions: {
      accessAdmin: true,
      manageResources: true,
      manageVideos: true,
      manageCms: false,
      manageTheme: false,
      manageRoles: false,
    },
  },
  {
    id: 'creator',
    name: 'Creator',
    badgeColor: 'emerald',
    description:
      'Verified resource creator who can publish and update catalog packages in Admin Studio.',
    isSystem: true,
    permissions: {
      accessAdmin: true,
      manageResources: true,
      manageVideos: false,
      manageCms: false,
      manageTheme: false,
      manageRoles: false,
    },
  },
  {
    id: 'vip',
    name: 'VIP Member',
    badgeColor: 'rose',
    description:
      'VIP Storefront member badge with priority storefront access. No Admin Studio access.',
    isSystem: true,
    permissions: {
      accessAdmin: false,
      manageResources: false,
      manageVideos: false,
      manageCms: false,
      manageTheme: false,
      manageRoles: false,
    },
  },
  {
    id: 'user',
    name: 'Player',
    badgeColor: 'slate',
    description:
      'Standard Storefront account for browsing, sharing product links, and downloading resources.',
    isSystem: true,
    permissions: {
      accessAdmin: false,
      manageResources: false,
      manageVideos: false,
      manageCms: false,
      manageTheme: false,
      manageRoles: false,
    },
  },
];

const DEFAULT_ASSIGNMENTS: UserRoleAssignment[] = [
  {
    email: OWNER_EMAIL,
    roleId: 'owner',
    updatedAt: '2026-12-04T00:00:00Z',
    updatedBy: OWNER_EMAIL,
  },
  {
    email: 'realashikhu@gmail.com',
    roleId: 'admin',
    updatedAt: '2026-12-06T00:00:00Z',
    updatedBy: OWNER_EMAIL,
  },
  {
    email: 'admin@craftcore.studio',
    roleId: 'admin',
    updatedAt: '2026-12-04T00:00:00Z',
    updatedBy: OWNER_EMAIL,
  },
];

const DEFAULT_STATE: RoleState = {
  roles: DEFAULT_ROLES,
  assignments: DEFAULT_ASSIGNMENTS,
};

const EMPTY_PERMISSIONS: RolePermissions = {
  accessAdmin: false,
  manageResources: false,
  manageVideos: false,
  manageCms: false,
  manageTheme: false,
  manageRoles: false,
};

function assertOwnerCanEditRoles(actorEmail?: string | null): void {
  if (!isOwnerAccount(actorEmail)) {
    throw new Error(
      `Access denied: only ${OWNER_EMAIL} can create, edit, or assign roles.`,
    );
  }
}

function sanitizeRolePermissions(
  roleId: string,
  perms: Partial<RolePermissions>,
): RolePermissions {
  if (roleId === 'owner') {
    return {
      accessAdmin: true,
      manageResources: true,
      manageVideos: true,
      manageCms: true,
      manageTheme: true,
      manageRoles: true,
    };
  }
  return {
    accessAdmin: Boolean(perms.accessAdmin),
    manageResources: Boolean(perms.manageResources),
    manageVideos: Boolean(perms.manageVideos),
    manageCms: Boolean(perms.manageCms),
    manageTheme: Boolean(perms.manageTheme),
    // Role editing is strictly exclusive to the Owner account
    manageRoles: false,
  };
}

function normalizeState(raw: Partial<RoleState> | null): RoleState {
  const savedRoles = Array.isArray(raw?.roles) ? raw.roles : [];
  const byId = new Map<string, RoleDefinition>();

  for (const def of DEFAULT_ROLES) {
    byId.set(def.id, {
      ...def,
      permissions: sanitizeRolePermissions(def.id, def.permissions),
    });
  }

  for (const item of savedRoles) {
    if (!item?.id || !item?.name) continue;
    const base = byId.get(item.id);
    byId.set(item.id, {
      id: item.id,
      name: item.name.trim() || base?.name || item.id,
      badgeColor: item.badgeColor || base?.badgeColor || 'slate',
      description: item.description ?? base?.description ?? '',
      isSystem: base ? base.isSystem : Boolean(item.isSystem),
      permissions: sanitizeRolePermissions(item.id, item.permissions ?? base?.permissions ?? {}),
    });
  }

  const savedAssignments = Array.isArray(raw?.assignments)
    ? raw.assignments
    : DEFAULT_ASSIGNMENTS;
  const assignByEmail = new Map<string, UserRoleAssignment>();

  for (const entry of savedAssignments) {
    const email = normalizeEmail(entry?.email);
    if (!email || email === OWNER_EMAIL) continue;
    const roleId = byId.has(entry.roleId) && entry.roleId !== 'owner' ? entry.roleId : 'user';
    assignByEmail.set(email, {
      email,
      roleId,
      updatedAt: entry.updatedAt || new Date().toISOString(),
      updatedBy: entry.updatedBy || OWNER_EMAIL,
    });
  }

  // Ensure default admin assignments stay seeded unless assignments already existed
  if (!raw?.assignments) {
    for (const def of DEFAULT_ASSIGNMENTS) {
      if (def.email !== OWNER_EMAIL && !assignByEmail.has(def.email)) {
        assignByEmail.set(def.email, def);
      }
    }
  }

  return {
    roles: Array.from(byId.values()),
    assignments: [
      {
        email: OWNER_EMAIL,
        roleId: 'owner',
        updatedAt: '2026-12-04T00:00:00Z',
        updatedBy: OWNER_EMAIL,
      },
      ...Array.from(assignByEmail.values()),
    ],
  };
}

function readState(): RoleState {
  try {
    const raw = localStorage.getItem(ROLES_STORAGE_KEY);
    if (!raw) {
      const initial = normalizeState(DEFAULT_STATE);
      localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return normalizeState(JSON.parse(raw) as Partial<RoleState>);
  } catch {
    return normalizeState(DEFAULT_STATE);
  }
}

function writeState(state: RoleState): RoleState {
  const normalized = normalizeState(state);
  try {
    localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage errors
  }
  return normalized;
}

export const ROLE_BADGE_CLASSES: Record<RoleBadgeColor, string> = {
  amber: 'border-amber-400/55 bg-amber-500/20 text-amber-200',
  sky: 'border-sky-400/50 bg-sky-500/20 text-sky-200',
  indigo: 'border-indigo-400/50 bg-indigo-500/20 text-indigo-200',
  emerald: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
  rose: 'border-rose-400/50 bg-rose-500/20 text-rose-200',
  slate: 'border-white/35 bg-white/[0.08] text-blue-100',
};

export const roleService = {
  getState(): RoleState {
    return readState();
  },

  listRoles(): RoleDefinition[] {
    return readState().roles;
  },

  listAssignments(): UserRoleAssignment[] {
    return readState().assignments;
  },

  getRoleById(roleId?: string | null): RoleDefinition {
    const roles = readState().roles;
    return (
      roles.find((r) => r.id === roleId) ??
      roles.find((r) => r.id === 'user') ??
      DEFAULT_ROLES[DEFAULT_ROLES.length - 1]
    );
  },

  getAssignedRoleForEmail(email?: string | null): string | null {
    const normalized = normalizeEmail(email);
    if (!normalized) return null;
    if (normalized === OWNER_EMAIL) return 'owner';
    const state = readState();
    const match = state.assignments.find((a) => a.email === normalized);
    if (!match) return null;
    return state.roles.some((r) => r.id === match.roleId) ? match.roleId : 'user';
  },

  getPermissionsForUser(user: AuthUser | null): RolePermissions {
    if (!user) return EMPTY_PERMISSIONS;
    if (isOwnerAccount(user.email)) {
      return sanitizeRolePermissions('owner', {});
    }
    const roleDef = this.getRoleById(user.role);
    return sanitizeRolePermissions(roleDef.id, roleDef.permissions);
  },

  updateRole(
    actorEmail: string | undefined | null,
    roleId: string,
    patch: {
      name?: string;
      badgeColor?: RoleBadgeColor;
      description?: string;
      permissions?: Partial<RolePermissions>;
    },
  ): RoleState {
    assertOwnerCanEditRoles(actorEmail);
    const state = readState();
    const roles = state.roles.map((role) => {
      if (role.id !== roleId) return role;
      return {
        ...role,
        name: patch.name !== undefined ? patch.name.trim() || role.name : role.name,
        badgeColor: patch.badgeColor ?? role.badgeColor,
        description:
          patch.description !== undefined ? patch.description : role.description,
        permissions: sanitizeRolePermissions(role.id, {
          ...role.permissions,
          ...patch.permissions,
        }),
      };
    });
    return writeState({ ...state, roles });
  },

  createRole(
    actorEmail: string | undefined | null,
    input: {
      name: string;
      badgeColor: RoleBadgeColor;
      description: string;
      permissions: Partial<RolePermissions>;
    },
  ): RoleState {
    assertOwnerCanEditRoles(actorEmail);
    const cleanName = input.name.trim();
    if (!cleanName) {
      throw new Error('Role name is required.');
    }
    const baseSlug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = baseSlug || `role-${Date.now()}`;
    const state = readState();
    if (state.roles.some((r) => r.id === id)) {
      throw new Error(`A role with ID "${id}" already exists.`);
    }
    const created: RoleDefinition = {
      id,
      name: cleanName,
      badgeColor: input.badgeColor,
      description: input.description.trim() || 'Custom CraftCore Studio role.',
      isSystem: false,
      permissions: sanitizeRolePermissions(id, input.permissions),
    };
    return writeState({
      ...state,
      roles: [...state.roles, created],
    });
  },

  deleteRole(actorEmail: string | undefined | null, roleId: string): RoleState {
    assertOwnerCanEditRoles(actorEmail);
    const state = readState();
    const target = state.roles.find((r) => r.id === roleId);
    if (!target) return state;
    if (target.isSystem) {
      throw new Error('Built-in system roles cannot be deleted.');
    }
    const roles = state.roles.filter((r) => r.id !== roleId);
    const assignments = state.assignments.map((a) =>
      a.roleId === roleId
        ? {
            ...a,
            roleId: 'user',
            updatedAt: new Date().toISOString(),
            updatedBy: OWNER_EMAIL,
          }
        : a,
    );
    return writeState({ roles, assignments });
  },

  assignUserRole(
    actorEmail: string | undefined | null,
    targetEmail: string,
    roleId: string,
  ): RoleState {
    assertOwnerCanEditRoles(actorEmail);
    const email = normalizeEmail(targetEmail);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (email === OWNER_EMAIL) {
      throw new Error(`${OWNER_EMAIL} is permanently locked as Owner.`);
    }
    if (roleId === 'owner') {
      throw new Error(`The Owner role is exclusively reserved for ${OWNER_EMAIL}.`);
    }
    const state = readState();
    if (!state.roles.some((r) => r.id === roleId)) {
      throw new Error('Selected role does not exist.');
    }

    const nextEntry: UserRoleAssignment = {
      email,
      roleId,
      updatedAt: new Date().toISOString(),
      updatedBy: OWNER_EMAIL,
    };

    const exists = state.assignments.some((a) => a.email === email);
    const assignments = exists
      ? state.assignments.map((a) => (a.email === email ? nextEntry : a))
      : [...state.assignments, nextEntry];

    return writeState({ ...state, assignments });
  },

  removeUserAssignment(
    actorEmail: string | undefined | null,
    targetEmail: string,
  ): RoleState {
    assertOwnerCanEditRoles(actorEmail);
    const email = normalizeEmail(targetEmail);
    if (email === OWNER_EMAIL) {
      throw new Error(`${OWNER_EMAIL} cannot be removed from Owner.`);
    }
    const state = readState();
    const assignments = state.assignments.filter((a) => a.email !== email);
    return writeState({ ...state, assignments });
  },

  resetToDefaults(actorEmail: string | undefined | null): RoleState {
    assertOwnerCanEditRoles(actorEmail);
    return writeState(DEFAULT_STATE);
  },
};
