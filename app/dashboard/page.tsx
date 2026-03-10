import { requireSession } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export default async function DashboardPage() {
  const session = await requireSession();
  const [supplierCount, pending, alerts, highRisk] = await Promise.all([
    prisma.supplier.count({ where: { orgId: session.orgId } }),
    prisma.supplier.count({ where: { orgId: session.orgId, status: 'PENDING_REVIEW' } }),
    prisma.alert.count({ where: { orgId: session.orgId, read: false } }),
    prisma.riskAssessment.count({ where: { orgId: session.orgId, band: { in: ['HIGH', 'CRITICAL'] } } })
  ]);

  return <div className='grid grid-cols-2 gap-4'>{[
    ['Suppliers', supplierCount], ['Pending review', pending], ['Unread alerts', alerts], ['High risk', highRisk]
  ].map(([label, value]) => <div key={String(label)} className='card'><div className='text-sm text-slate-600'>{label}</div><div className='text-3xl font-semibold'>{String(value)}</div></div>)}</div>;
}
