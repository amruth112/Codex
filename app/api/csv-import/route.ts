import { NextRequest, NextResponse } from 'next/server';
import { parse } from 'csv-parse/sync';
import { requireSession } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  const s = await requireSession();
  const text = await req.text();
  const rows = parse(text, { columns: true, skip_empty_lines: true });
  let inserted = 0;
  for (const row of rows) {
    const exists = await prisma.supplier.findFirst({ where: { orgId: s.orgId, legalName: row.legalName, registrationNumber: row.registrationNumber } });
    if (exists) continue;
    await prisma.supplier.create({ data: { orgId: s.orgId, legalName: row.legalName, registrationNumber: row.registrationNumber, country: row.country || 'Unknown', status: 'ONBOARDING' } });
    inserted++;
  }
  return NextResponse.json({ inserted, total: rows.length });
}
