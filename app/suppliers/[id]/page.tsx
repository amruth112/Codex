import { requireSession } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { extractDocumentFields } from '@/lib/services/extraction';
import { runComplianceForSupplier } from '@/lib/services/compliance';
import { computeRisk } from '@/lib/services/risk';
import { auditLog } from '@/lib/services/audit';
import { redirect } from 'next/navigation';

export default async function SupplierDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  const supplier = await prisma.supplier.findFirst({ where: { id, orgId: session.orgId }, include: { documents: { include: { extractedFields: true } }, checks: true, risks: { orderBy: { createdAt: 'desc' }, take: 1 }, workflows: { include: { steps: true } } } });
  if (!supplier) return <div>Not found</div>;

  async function uploadDoc(formData: FormData) {
    'use server';
    const s = await requireSession();
    const file = formData.get('file') as File;
    const text = await file.text();
    const document = await prisma.document.create({ data: { orgId: s.orgId, supplierId: id, title: file.name, fileKey: `local/${Date.now()}-${file.name}`, mimeType: file.type || 'text/plain', extractedText: text.slice(0, 25000) } });
    const fields = await extractDocumentFields(text);
    await prisma.extractedField.createMany({ data: fields.map((f: any) => ({ documentId: document.id, fieldName: f.fieldName, fieldValue: String(f.fieldValue || ''), confidence: Number(f.confidence || 0.5), evidence: f.evidence || null, source: f.source || 'llm' })) });
    await runComplianceForSupplier(s.orgId, id);
    const checks = await prisma.complianceCheck.findMany({ where: { orgId: s.orgId, supplierId: id } });
    const reqCount = await prisma.documentRequirement.count({ where: { orgId: s.orgId, categoryId: supplier.categoryId || undefined } });
    const failCount = checks.filter((c) => c.status === 'fail').length;
    const risk = computeRisk({ completenessPct: reqCount ? Math.max(0, ((reqCount - failCount) / reqCount) * 100) : 100, expiringSoonCount: 0, criticalMissingCount: checks.filter((c) => c.severity === 'critical').length, criticalityTier: supplier.criticalityTier === 'high' ? 'high' : supplier.criticalityTier === 'medium' ? 'medium' : 'low', staleReviewDays: 10, negativeFindings: failCount });
    await prisma.riskAssessment.create({ data: { orgId: s.orgId, supplierId: id, score: risk.score, band: risk.band as any, factors: risk.factors } });
    await auditLog(s.orgId, 'document.uploaded', 'Supplier', id, s.userId, { documentId: document.id });
    redirect(`/suppliers/${id}`);
  }

  async function submitApproval() {
    'use server';
    const s = await requireSession();
    const workflow = await prisma.approvalWorkflow.create({ data: { orgId: s.orgId, supplierId: id, status: 'submitted', steps: { create: [{ sequence: 1, role: 'COMPLIANCE_MANAGER' }, { sequence: 2, role: 'ADMIN' }] } } });
    await prisma.supplier.update({ where: { id }, data: { status: 'PENDING_REVIEW' } });
    await auditLog(s.orgId, 'approval.submitted', 'ApprovalWorkflow', workflow.id, s.userId);
    redirect(`/suppliers/${id}`);
  }

  const risk = supplier.risks[0];
  return <div className='space-y-4'>
    <div className='card'><h1 className='text-2xl font-semibold'>{supplier.legalName}</h1><p>{supplier.status} · {supplier.country}</p><p>Risk: {risk ? `${risk.score} (${risk.band})` : 'Not scored yet'}</p></div>
    <form action={uploadDoc} className='card space-y-2'><h2 className='font-semibold'>Upload document</h2><input name='file' type='file' required className='border p-2 rounded w-full'/><button className='bg-slate-900 text-white rounded px-3 py-2'>Upload and extract</button></form>
    <form action={submitApproval} className='card'><button className='bg-emerald-700 text-white rounded px-3 py-2'>Submit for approval</button></form>
    <div className='card'><h2 className='font-semibold'>Documents</h2>{supplier.documents.map(d=><div key={d.id} className='border-t py-2'><div>{d.title}</div><ul className='text-xs text-slate-600'>{d.extractedFields.map(f=><li key={f.id}>{f.fieldName}: {f.fieldValue} ({Math.round(f.confidence*100)}%)</li>)}</ul></div>)}</div>
    <div className='card'><h2 className='font-semibold'>Compliance checks</h2>{supplier.checks.map(c=><div key={c.id} className='border-t py-2 text-sm'>{c.ruleName}: {c.details} ({c.severity})</div>)}</div>
  </div>
}
