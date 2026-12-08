export const ROLE_HIERARCHY = [
  "super_admin",
  "admin",
  "lead",
  "core_team",
  "commission",
  "volunteer",
  "member",
] as const;

export type GovernanceRole = (typeof ROLE_HIERARCHY)[number];

export const ROLE_LEVELS: Record<string, number> = {
  super_admin: 100,
  admin: 90,
  lead: 80,
  core_team: 70,
  commission: 60,
  volunteer: 50,
  member: 10,
  event_manager: 60,
  trainer: 60,
  scanner: 60,
};

export function roleLevel(role?: string | null) {
  return role ? ROLE_LEVELS[role] ?? 0 : 0;
}

export function inheritsRole(userLevel: number, requiredRole: string) {
  return userLevel >= roleLevel(requiredRole);
}
