import { prisma } from '@/lib/db';

export async function auditLog(orgId: string, action: string, entityType: string, entityId: string, userId?: string, metadata?: unknown) {
  await prisma.auditLog.create({ data: { orgId, action, entityType, entityId, userId, metadata: metadata as any } });
}
