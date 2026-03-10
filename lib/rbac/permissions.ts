import { Role } from '@prisma/client';

const roleWeights: Record<Role, number> = {
  OWNER: 100,
  ADMIN: 90,
  PROCUREMENT_MANAGER: 70,
  COMPLIANCE_MANAGER: 70,
  REVIEWER: 50,
  VIEWER: 10
};

export function canEditSuppliers(role: Role) {
  return roleWeights[role] >= roleWeights.PROCUREMENT_MANAGER;
}

export function canApprove(role: Role) {
  return [Role.OWNER, Role.ADMIN, Role.COMPLIANCE_MANAGER, Role.REVIEWER].includes(role);
}

export function canManageSettings(role: Role) {
  return [Role.OWNER, Role.ADMIN].includes(role);
}
