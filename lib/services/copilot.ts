import { prisma } from '@/lib/db';

export async function answerCopilot(orgId: string, question: string) {
  const suppliers = await prisma.supplier.findMany({ where: { orgId }, include: { checks: true, risks: { orderBy: { createdAt: 'desc' }, take: 1 } }, take: 50 });
  const lower = question.toLowerCase();
  let matched = suppliers;
  if (lower.includes('missing insurance')) {
    matched = suppliers.filter((s) => s.checks.some((c) => c.details.toLowerCase().includes('insurance')));
  } else if (lower.includes('high risk')) {
    matched = suppliers.filter((s) => (s.risks[0]?.band === 'HIGH' || s.risks[0]?.band === 'CRITICAL'));
  }
  return {
    answer: matched.length ? `Found ${matched.length} supplier(s): ${matched.map((s) => s.legalName).slice(0, 8).join(', ')}` : 'No matching suppliers found.',
    evidence: matched.map((s) => ({ supplier: s.legalName, status: s.status, riskBand: s.risks[0]?.band ?? 'N/A' })).slice(0, 10),
    risks: matched.filter((s) => s.risks[0]?.band === 'CRITICAL').map((s) => `${s.legalName} is critical risk`),
    recommendedActions: ['Review missing critical documents', 'Escalate critical risk suppliers for manual review']
  };
}
