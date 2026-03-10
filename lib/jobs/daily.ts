import { prisma } from '@/lib/db';
import { addDays } from 'date-fns';

export async function runDailyJobs() {
  const threshold = addDays(new Date(), 30);
  const expiringDocs = await prisma.document.findMany({ where: { expiryDate: { lte: threshold, gte: new Date() } }, include: { supplier: true } });
  for (const doc of expiringDocs) {
    await prisma.alert.create({ data: { orgId: doc.orgId, supplierId: doc.supplierId, type: 'expiry_soon', title: 'Expiring document', body: `${doc.title} for ${doc.supplier.legalName} expires before ${threshold.toISOString().slice(0,10)}`, severity: 'medium' } });
  }
  return { expiringAlerts: expiringDocs.length };
}
