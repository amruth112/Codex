import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { addDays } from 'date-fns';

export async function POST(){
  const threshold = addDays(new Date(), 30);
  const docs = await prisma.document.findMany({ where: { expiryDate: { lte: threshold, gte: new Date() } }, include: { supplier: true } });
  for (const d of docs) {
    await prisma.alert.create({ data: { orgId: d.orgId, supplierId: d.supplierId, type: 'expiry_soon', title: 'Document expiring soon', body: `${d.title} for ${d.supplier.legalName} expires within 30 days`, severity: 'high' } });
  }
  return NextResponse.json({ created: docs.length });
}
