import { prisma } from '@/lib/db';

export async function runComplianceForSupplier(orgId: string, supplierId: string) {
  const supplier = await prisma.supplier.findFirst({
    where: { id: supplierId, orgId },
    include: { category: true, documents: true }
  });
  if (!supplier || !supplier.categoryId) return;

  await prisma.complianceCheck.deleteMany({ where: { orgId, supplierId } });

  const reqs = await prisma.documentRequirement.findMany({
    where: { orgId, categoryId: supplier.categoryId },
    include: { documentType: true }
  });

  const checks = [] as { ruleName: string; status: string; severity: string; details: string }[];
  for (const req of reqs) {
    const docs = supplier.documents.filter((d) => d.documentTypeId === req.documentTypeId);
    if (req.required && docs.length === 0) {
      checks.push({ ruleName: 'required_document_present', status: 'fail', severity: req.blockApprovalIfMissing ? 'critical' : 'high', details: `Missing ${req.documentType.name}` });
      continue;
    }
    docs.forEach((doc) => {
      if (doc.expiryDate && doc.expiryDate < new Date()) {
        checks.push({ ruleName: 'document_expired', status: 'fail', severity: 'high', details: `${doc.title} is expired` });
      }
    });
  }

  await prisma.complianceCheck.createMany({
    data: checks.map((c) => ({ ...c, orgId, supplierId }))
  });
}
