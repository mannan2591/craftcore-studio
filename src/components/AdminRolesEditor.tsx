import {
  Check,
  Copy,
  Crown,
  Database,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { authService, getConfiguredAdminEmails } from '../services/authService';
import {
  isOwnerAccount,
  OWNER_EMAIL,
  ROLE_BADGE_CLASSES,
  roleService,
} from '../services/roleService';
import {
  SUPABASE_USER_DIRECTORY_SQL,
  userDirectoryService,
} from '../services/userDirectoryService';
import type {
  AuthUser,
  DirectoryUser,
  RoleBadgeColor,
  RolePermissions,
  RoleState,
} from '../types/auth';
import { copyTextToClipboard } from '../utils/shareUrl';

interface AdminRolesEditorProps {
  currentUser: AuthUser;
  roleState: RoleState;
  onRoleStateChange: (next: RoleState, notice: string) => void;
}

const BADGE_COLORS: Array<{ id: RoleBadgeColor; label: string }> = [
  { id: 'amber', label: 'Gold' },
  { id: 'sky', label: 'Sky Blue' },
  { id: 'indigo', label: 'Indigo' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'rose', label: 'Rose' },
  { id: 'slate', label: 'Frost' },
];

const PERMISSION_META: Array<{
  key: keyof RolePermissions;
  label: string;
  ownerOnly?: boolean;
}> = [
  { key: 'accessAdmin', label: 'Access Admin Studio' },
  { key: 'manageResources', label: 'Manage Catalog' },
  { key: 'manageVideos', label: 'Manage Videos' },
  { key: 'manageCms', label: 'Edit Site Text & FAQ' },
  { key: 'manageTheme', label: 'Edit Theme & Branding' },
  { key: 'manageRoles', label: 'Edit Roles (Owner)', ownerOnly: true },
];

const EMPTY_CUSTOM_PERMS: RolePermissions = {
  accessAdmin: false,
  manageResources: false,
  manageVideos: false,
  manageCms: false,
  manageTheme: false,
  manageRoles: false,
};

export function AdminRolesEditor({
  currentUser,
  roleState,
  onRoleStateChange,
}: AdminRolesEditorProps) {
  const isOwner = isOwnerAccount(currentUser.email);

  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [supabaseProfilesReady, setSupabaseProfilesReady] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [showSqlSetup, setShowSqlSetup] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const [assignEmail, setAssignEmail] = useState('');
  const [assignRoleId, setAssignRoleId] = useState('admin');
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleColor, setNewRoleColor] = useState<RoleBadgeColor>('emerald');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRolePerms, setNewRolePerms] =
    useState<RolePermissions>(EMPTY_CUSTOM_PERMS);
  const [errorMsg, setErrorMsg] = useState('');

  const loadDirectory = useCallback(async () => {
    const result = await userDirectoryService.listAllUsers(
      roleState.assignments,
      authService.listKnownAccounts(),
      getConfiguredAdminEmails(),
    );
    return result;
  }, [roleState.assignments]);

  const refreshUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    try {
      const result = await loadDirectory();
      setUsers(result.users);
      setSupabaseProfilesReady(result.supabaseProfilesReady);
    } finally {
      setIsLoadingUsers(false);
    }
  }, [loadDirectory]);

  useEffect(() => {
    let active = true;
    void loadDirectory().then((result) => {
      if (!active) return;
      setUsers(result.users);
      setSupabaseProfilesReady(result.supabaseProfilesReady);
    });
    return () => {
      active = false;
    };
  }, [loadDirectory]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const roleName =
        roleState.roles.find((r) => r.id === u.role)?.name ?? u.role;
      return `${u.username} ${u.email} ${u.provider} ${roleName}`
        .toLowerCase()
        .includes(q);
    });
  }, [users, userSearch, roleState.roles]);

  const assignableRoles = roleState.roles.filter((r) => r.id !== 'owner');

  const runMutation = (fn: () => RoleState, notice: string) => {
    setErrorMsg('');
    try {
      const next = fn();
      onRoleStateChange(next, notice);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to update roles.',
      );
    }
  };

  const handleAssignRole = (targetEmail: string, roleId: string) => {
    if (!isOwner) return;
    const cleanEmail = targetEmail.trim().toLowerCase();
    runMutation(
      () => roleService.assignUserRole(currentUser.email, cleanEmail, roleId),
      `Assigned "${roleService.getRoleById(roleId).name}" role to ${cleanEmail}`,
    );
    void userDirectoryService.syncRoleToSupabase(
      currentUser.email,
      cleanEmail,
      roleId,
    );
  };

  const handleAssignSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    handleAssignRole(assignEmail, assignRoleId);
    setAssignEmail('');
  };

  const handleCreateRoleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    const createdName = newRoleName.trim();
    runMutation(
      () =>
        roleService.createRole(currentUser.email, {
          name: createdName,
          badgeColor: newRoleColor,
          description: newRoleDesc,
          permissions: newRolePerms,
        }),
      `Created new role "${createdName}"`,
    );
    setNewRoleName('');
    setNewRoleDesc('');
    setNewRolePerms(EMPTY_CUSTOM_PERMS);
  };

  const handleCopySql = async () => {
    const copied = await copyTextToClipboard(SUPABASE_USER_DIRECTORY_SQL);
    if (copied) {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Owner Status / Strict Lock Banner */}
      <div
        className={`glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 ${
          isOwner
            ? 'border-amber-400/50 bg-amber-500/[0.08]'
            : 'border-rose-400/45 bg-rose-500/[0.08]'
        }`}
      >
        <div className="flex items-start gap-3">
          {isOwner ? (
            <Crown className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          ) : (
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
          )}
          <div>
            <h2 className="font-display text-sm font-bold text-white">
              {isOwner
                ? `Owner Role Editor Unlocked (${OWNER_EMAIL})`
                : 'Read-Only Lock — Owner Exclusive'}
            </h2>
            <p className="mt-1 text-xs text-blue-100/80">
              {isOwner
                ? 'Only your account can create roles, modify role permissions, or change user roles.'
                : `Only ${OWNER_EMAIL} can create, edit, or assign roles. You can view all registered users and roles below.`}
            </p>
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={() =>
              runMutation(
                () => roleService.resetToDefaults(currentUser.email),
                'Restored default roles & owner assignment',
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
            Reset Roles
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-400/45 bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* All Users Directory */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 text-sky-300" />
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                All Users Directory ({users.length})
              </h3>
              <p className="text-[11px] text-blue-100/75">
                {supabaseProfilesReady
                  ? 'Live synced with Supabase profiles + signed-in accounts.'
                  : 'Showing signed-in sessions, pre-assigned emails, and local accounts.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSqlSetup((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                supabaseProfilesReady
                  ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                  : 'border-sky-400/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {supabaseProfilesReady
                ? 'Supabase User Sync Active'
                : 'Enable Global Supabase User Sync'}
            </button>

            <button
              type="button"
              onClick={() => void refreshUsers()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-sky-300 ${isLoadingUsers ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {showSqlSetup && (
          <div className="rounded-xl border border-sky-400/40 bg-[#050b24]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-blue-100/85">
                Run this once in your{' '}
                <a
                  href="https://supabase.com/dashboard/project/fxnndghjtogrobiekarq/sql/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sky-300 underline"
                >
                  Supabase SQL Editor
                </a>{' '}
                to automatically sync all existing &amp; future Google/Email sign-ins across every device:
              </div>
              <button
                type="button"
                onClick={() => void handleCopySql()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/35 bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.15]"
              >
                {copiedSql ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    Copied SQL
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-sky-300" />
                    Copy SQL
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-48 overflow-auto rounded-lg border border-white/25 bg-black/40 p-3 font-mono text-[10px] leading-relaxed text-sky-100">
              {SUPABASE_USER_DIRECTORY_SQL}
            </pre>
          </div>
        )}

        {/* Search + Pre-Assign Email */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blue-200/70" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search all users by name, email, role..."
              className="glass-input w-full rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-blue-200/45 outline-none"
            />
          </div>

          <form
            onSubmit={handleAssignSubmit}
            className="grid gap-2 sm:grid-cols-12 lg:col-span-7"
          >
            <input
              type="email"
              required
              disabled={!isOwner}
              value={assignEmail}
              onChange={(e) => setAssignEmail(e.target.value)}
              placeholder="Pre-assign role by email (e.g. player@gmail.com)"
              className="glass-input sm:col-span-6 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-blue-200/45 outline-none disabled:opacity-50"
            />
            <select
              aria-label="Select role for new user email"
              disabled={!isOwner}
              value={assignRoleId}
              onChange={(e) => setAssignRoleId(e.target.value)}
              className="glass-input sm:col-span-3 rounded-xl px-3 py-2.5 text-xs text-white outline-none disabled:opacity-50"
            >
              {assignableRoles.map((r) => (
                <option key={r.id} value={r.id} className="bg-slate-950">
                  {r.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!isOwner}
              className="glass-shine sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-3 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-45"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add / Set Role
            </button>
          </form>
        </div>

        {/* Full User List */}
        <div className="space-y-2 pt-1">
          {filteredUsers.map((user) => {
            const roleDef =
              roleState.roles.find((r) => r.id === user.role) ??
              roleState.roles[roleState.roles.length - 1];
            const isEntryOwner = user.email.toLowerCase() === OWNER_EMAIL;
            const hasExplicitAssignment = roleState.assignments.some(
              (a) => a.email.toLowerCase() === user.email.toLowerCase(),
            );
            const initial = (user.username || user.email).slice(0, 1).toUpperCase();

            return (
              <div
                key={user.email}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/30 bg-white/[0.04] px-3.5 py-2.5 transition-colors hover:border-white/45"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.username}
                      className="h-8 w-8 shrink-0 rounded-full border border-white/40 object-cover"
                    />
                  ) : (
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                        isEntryOwner
                          ? 'border-amber-400/60 bg-amber-500/25 text-amber-200'
                          : 'border-white/35 bg-white/10 text-sky-200'
                      }`}
                    >
                      {initial}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {isEntryOwner && (
                        <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      )}
                      <span className="truncate text-xs font-bold text-white">
                        {user.username}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${ROLE_BADGE_CLASSES[roleDef.badgeColor]}`}
                      >
                        {roleDef.name}
                      </span>
                      <span className="rounded-md border border-white/25 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9px] uppercase text-blue-100/75">
                        {user.provider}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-blue-100/75">
                      <span className="truncate">{user.email}</span>
                      {user.lastSeenAt && (
                        <span className="text-[10px] text-sky-200/70">
                          • active {new Date(user.lastSeenAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {isEntryOwner ? (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-200">
                    <Lock className="h-3 w-3" />
                    Permanent Owner
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Role for ${user.email}`}
                      disabled={!isOwner}
                      value={roleDef.id}
                      onChange={(e) => handleAssignRole(user.email, e.target.value)}
                      className="glass-input rounded-lg px-2.5 py-1.5 text-xs text-white outline-none disabled:opacity-50"
                    >
                      {assignableRoles.map((r) => (
                        <option key={r.id} value={r.id} className="bg-slate-950">
                          {r.name}
                        </option>
                      ))}
                    </select>
                    {hasExplicitAssignment && (
                      <button
                        type="button"
                        disabled={!isOwner}
                        onClick={() =>
                          runMutation(
                            () =>
                              roleService.removeUserAssignment(
                                currentUser.email,
                                user.email,
                              ),
                            `Reset ${user.email} back to default role`,
                          )
                        }
                        title="Reset custom role override"
                        className="rounded-lg border border-rose-400/40 bg-rose-500/15 p-1.5 text-rose-200 hover:bg-rose-500/30 disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filteredUsers.length === 0 && (
            <div className="rounded-xl border border-white/25 bg-white/[0.03] p-6 text-center text-xs text-blue-100/75">
              No users match "{userSearch}".
            </div>
          )}
        </div>
      </section>

      {/* Role Definitions & Permissions */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-sky-300" />
            <h3 className="font-display text-sm font-bold text-white">
              Roles &amp; Permissions Matrix ({roleState.roles.length})
            </h3>
          </div>
          <span className="font-mono text-[10px] text-blue-200/75">
            Role editing locked to {OWNER_EMAIL}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {roleState.roles.map((role) => {
            const isOwnerRole = role.id === 'owner';
            return (
              <div
                key={role.id}
                className="rounded-2xl border border-white/35 bg-white/[0.04] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <input
                      type="text"
                      disabled={!isOwner || isOwnerRole}
                      value={role.name}
                      onChange={(e) =>
                        runMutation(
                          () =>
                            roleService.updateRole(currentUser.email, role.id, {
                              name: e.target.value,
                            }),
                          `Renamed role "${role.id}"`,
                        )
                      }
                      aria-label={`${role.name} role name`}
                      className="glass-input min-w-0 flex-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white outline-none disabled:opacity-70"
                    />
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${ROLE_BADGE_CLASSES[role.badgeColor]}`}
                    >
                      {role.id}
                    </span>
                  </div>

                  {!role.isSystem && (
                    <button
                      type="button"
                      disabled={!isOwner}
                      onClick={() =>
                        runMutation(
                          () =>
                            roleService.deleteRole(currentUser.email, role.id),
                          `Deleted role "${role.name}"`,
                        )
                      }
                      title="Delete custom role"
                      className="rounded-lg border border-rose-400/40 bg-rose-500/15 p-1.5 text-rose-200 hover:bg-rose-500/30 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`${role.name} badge color`}
                    disabled={!isOwner || isOwnerRole}
                    value={role.badgeColor}
                    onChange={(e) =>
                      runMutation(
                        () =>
                          roleService.updateRole(currentUser.email, role.id, {
                            badgeColor: e.target.value as RoleBadgeColor,
                          }),
                        `Updated badge color for "${role.name}"`,
                      )
                    }
                    className="glass-input rounded-lg px-2 py-1 text-[11px] text-white outline-none disabled:opacity-60"
                  >
                    {BADGE_COLORS.map((c) => (
                      <option key={c.id} value={c.id} className="bg-slate-950">
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    disabled={!isOwner || isOwnerRole}
                    value={role.description}
                    onChange={(e) =>
                      runMutation(
                        () =>
                          roleService.updateRole(currentUser.email, role.id, {
                            description: e.target.value,
                          }),
                        `Updated description for "${role.name}"`,
                      )
                    }
                    aria-label={`${role.name} description`}
                    className="glass-input min-w-0 flex-1 rounded-lg px-2.5 py-1 text-[11px] text-blue-100/85 outline-none disabled:opacity-70"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {PERMISSION_META.map(({ key, label, ownerOnly }) => {
                    const checked = role.permissions[key];
                    const locked = !isOwner || isOwnerRole || Boolean(ownerOnly);
                    return (
                      <label
                        key={key}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                          checked
                            ? 'border-sky-400/40 bg-sky-500/[0.12] text-white'
                            : 'border-white/20 bg-white/[0.02] text-blue-100/65'
                        } ${locked ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:border-white/40'}`}
                      >
                        <input
                          type="checkbox"
                          disabled={locked}
                          checked={checked}
                          onChange={(e) =>
                            runMutation(
                              () =>
                                roleService.updateRole(
                                  currentUser.email,
                                  role.id,
                                  {
                                    permissions: { [key]: e.target.checked },
                                  },
                                ),
                              `Updated permissions for "${role.name}"`,
                            )
                          }
                          className="accent-sky-400"
                        />
                        <span className="truncate">{label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Create Custom Role */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-sky-300" />
          <h3 className="font-display text-sm font-bold text-white">
            Create Custom Role
          </h3>
        </div>

        <form onSubmit={handleCreateRoleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-12">
            <input
              type="text"
              required
              disabled={!isOwner}
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="Role name (e.g. Support Staff)"
              className="glass-input sm:col-span-4 rounded-xl px-3.5 py-2 text-xs text-white placeholder-blue-200/45 outline-none disabled:opacity-50"
            />
            <select
              disabled={!isOwner}
              value={newRoleColor}
              onChange={(e) =>
                setNewRoleColor(e.target.value as RoleBadgeColor)
              }
              className="glass-input sm:col-span-2 rounded-xl px-3 py-2 text-xs text-white outline-none disabled:opacity-50"
            >
              {BADGE_COLORS.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-950">
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              disabled={!isOwner}
              value={newRoleDesc}
              onChange={(e) => setNewRoleDesc(e.target.value)}
              placeholder="Short description of this role's duties"
              className="glass-input sm:col-span-6 rounded-xl px-3.5 py-2 text-xs text-white placeholder-blue-200/45 outline-none disabled:opacity-50"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {PERMISSION_META.filter((p) => !p.ownerOnly).map(({ key, label }) => (
              <label
                key={key}
                className={`flex items-center gap-2 rounded-xl border border-white/30 bg-white/[0.04] px-3 py-1.5 text-xs text-blue-100 ${
                  isOwner ? 'cursor-pointer hover:border-white/50' : 'opacity-50'
                }`}
              >
                <input
                  type="checkbox"
                  disabled={!isOwner}
                  checked={newRolePerms[key]}
                  onChange={(e) =>
                    setNewRolePerms((prev) => ({
                      ...prev,
                      [key]: e.target.checked,
                    }))
                  }
                  className="accent-sky-400"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={!isOwner}
            className="glass-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-45"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Role
          </button>
        </form>
      </section>
    </div>
  );
}
