import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { subDays, addDays } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  await prisma.$transaction([
    prisma.approvalDecision.deleteMany(), prisma.approvalStep.deleteMany(), prisma.approvalWorkflow.deleteMany(),
    prisma.extractedField.deleteMany(), prisma.documentVersion.deleteMany(), prisma.document.deleteMany(),
    prisma.complianceCheck.deleteMany(), prisma.riskAssessment.deleteMany(), prisma.alert.deleteMany(),
    prisma.comment.deleteMany(), prisma.auditLog.deleteMany(), prisma.notification.deleteMany(),
    prisma.documentRequirement.deleteMany(), prisma.documentType.deleteMany(), prisma.supplierContact.deleteMany(), prisma.supplier.deleteMany(), prisma.supplierCategory.deleteMany(),
    prisma.membership.deleteMany(), prisma.invitation.deleteMany(), prisma.riskRule.deleteMany(), prisma.user.deleteMany(), prisma.organization.deleteMany()
  ]);

  const org = await prisma.organization.create({ data: { name: 'Northstar Manufacturing Group', slug: 'northstar', slackWebhookUrl: 'https://hooks.slack.com/services/example', emailFrom: 'alerts@supplieros.local' } });
  const pwd = await bcrypt.hash('SupplierOS123!', 10);
  const users = await Promise.all([
    ['ava.owner@supplieros.demo', 'Ava Thompson', Role.OWNER],
    ['liam.admin@supplieros.demo', 'Liam Carter', Role.ADMIN],
    ['maya.procurement@supplieros.demo', 'Maya Silva', Role.PROCUREMENT_MANAGER],
    ['nora.compliance@supplieros.demo', 'Nora Patel', Role.COMPLIANCE_MANAGER],
    ['owen.reviewer@supplieros.demo', 'Owen Lee', Role.REVIEWER],
    ['zoe.viewer@supplieros.demo', 'Zoe Kim', Role.VIEWER]
  ].map(async ([email, name, role]) => {
    const user = await prisma.user.create({ data: { email: email as string, name: name as string, passwordHash: pwd } });
    await prisma.membership.create({ data: { userId: user.id, orgId: org.id, role: role as Role } });
    return user;
  }));

  const [insurance, iso9001, tax, msa, codeConduct] = await Promise.all(['Certificate of Insurance', 'ISO 9001', 'VAT/Tax Certificate', 'Signed contract / MSA', 'Supplier Code of Conduct'].map((name) => prisma.documentType.create({ data: { name } })));
  const categories = await Promise.all(['Logistics', 'Raw Materials', 'IT Services', 'Packaging'].map((name) => prisma.supplierCategory.create({ data: { orgId: org.id, name, description: `${name} suppliers` } })));

  for (const c of categories) {
    for (const t of [insurance, iso9001, tax, codeConduct]) {
      await prisma.documentRequirement.create({ data: { orgId: org.id, categoryId: c.id, documentTypeId: t.id, required: true, expiryDaysWarning: 30, blockApprovalIfMissing: true } });
    }
  }

  const supplierNames = ['BlueWave Plastics GmbH','Ardent Logistics Pte Ltd','MapleForge Metals Inc','HelioGrid Power Systems','SummitPack Solutions','NovaCircuit Components','Everline Facility Services','Sterling Industrial Safety','Zenith Freight Networks','Atlas Cooling Equipment','Pioneer Rubber Works','Apex Data Hosting','Granite Tooling Co','Monarch Office Supply','Riverbend Chemical Traders','TerraFiber Textiles','DeltaSecure Cyber','Unity Fleet Services','Cobalt Precision Parts','Lumen Packaging Europe'];

  for (let i=0;i<supplierNames.length;i++) {
    const category = categories[i % categories.length];
    const supplier = await prisma.supplier.create({ data: {
      orgId: org.id, categoryId: category.id, legalName: supplierNames[i], tradingName: supplierNames[i].split(' ')[0],
      registrationNumber: `REG-${1200+i}`, country: i % 3 === 0 ? 'Germany' : i % 3 === 1 ? 'Singapore' : 'United States',
      status: i % 5 === 0 ? 'PENDING_REVIEW' : i % 6 === 0 ? 'APPROVED' : 'ONBOARDING', criticalityTier: i % 4 === 0 ? 'high' : 'medium',
      spendTier: i % 2 === 0 ? 'Strategic' : 'Operational', notes: 'Synthetic demo supplier', nextReviewAt: addDays(new Date(), i*10)
    }});
    await prisma.supplierContact.create({ data: { supplierId: supplier.id, name: `Contact ${i+1}`, email: `contact${i+1}@${supplierNames[i].toLowerCase().replace(/[^a-z]/g,'')}.com`, role: 'Compliance Lead' } });

    const hasInsurance = i % 4 !== 0;
    if (hasInsurance) {
      const doc = await prisma.document.create({ data: { orgId: org.id, supplierId: supplier.id, documentTypeId: insurance.id, title: 'Certificate of Insurance 2025.pdf', fileKey: `seed/${supplier.id}/insurance.pdf`, mimeType: 'application/pdf', extractedText: `${supplier.legalName} Certificate of Insurance Policy POL-${i} Expiry ${i%3===0?'2024-01-20':'2026-12-01'}`, expiryDate: i%3===0?subDays(new Date(), 10):addDays(new Date(), 120), issuer: 'Global Assurance', policyNumber: `POL-${i}` } });
      await prisma.extractedField.createMany({ data: [
        { documentId: doc.id, fieldName: 'supplier_legal_name', fieldValue: supplier.legalName, confidence: 0.98, evidence: supplier.legalName, source: 'llm' },
        { documentId: doc.id, fieldName: 'policy_number', fieldValue: `POL-${i}`, confidence: 0.95, evidence: `Policy POL-${i}`, source: 'regex' }
      ]});
    }

    const fail = !hasInsurance || i % 3 === 0;
    if (fail) {
      await prisma.complianceCheck.create({ data: { orgId: org.id, supplierId: supplier.id, ruleName: 'required_document_present', status: 'fail', severity: 'critical', details: 'Missing or expired Certificate of Insurance' } });
    }
    const score = fail ? 72 : 28;
    await prisma.riskAssessment.create({ data: { orgId: org.id, supplierId: supplier.id, score, band: score>70?'HIGH':'LOW', factors: [fail?'Missing critical requirement':'Strong documentation coverage'] } });
    if (fail) await prisma.alert.create({ data: { orgId: org.id, supplierId: supplier.id, type: 'missing_critical_doc', title: 'Missing critical document', body: `${supplier.legalName} needs insurance documentation`, severity: 'high' } });
  }

  await prisma.riskRule.createMany({ data: [
    { orgId: org.id, key: 'documentation_completeness', label: 'Documentation completeness', weight: 25 },
    { orgId: org.id, key: 'expiry_risk', label: 'Expiry risk', weight: 20 },
    { orgId: org.id, key: 'critical_requirement_gaps', label: 'Critical requirement gaps', weight: 25 },
    { orgId: org.id, key: 'review_recency', label: 'Review recency', weight: 10 }
  ]});

  await prisma.auditLog.create({ data: { orgId: org.id, userId: users[0].id, action: 'seed.initialized', entityType: 'Organization', entityId: org.id, metadata: { message: 'Demo tenant created' } } });
}

main().then(async ()=>{ await prisma.$disconnect(); }).catch(async (e)=>{ console.error(e); await prisma.$disconnect(); process.exit(1);});
