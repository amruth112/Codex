import { describe, expect, it } from 'vitest';
import { canApprove, canEditSuppliers } from '@/lib/rbac/permissions';
import { Role } from '@prisma/client';

describe('rbac permissions', () => {
  it('allows procurement manager to edit suppliers', () => {
    expect(canEditSuppliers(Role.PROCUREMENT_MANAGER)).toBe(true);
  });

  it('prevents viewer from approvals', () => {
    expect(canApprove(Role.VIEWER)).toBe(false);
  });
});
