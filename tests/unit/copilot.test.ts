import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
  prisma: {
    supplier: {
      findMany: vi.fn(async () => [
        { legalName: 'Acme', status: 'ONBOARDING', checks: [{ details: 'missing insurance' }], risks: [{ band: 'HIGH' }] }
      ])
    }
  }
}));

import { answerCopilot } from '@/lib/services/copilot';

describe('copilot', () => {
  it('returns grounded answers', async () => {
    const result = await answerCopilot('org', 'missing insurance');
    expect(result.answer).toContain('Acme');
    expect(result.evidence.length).toBeGreaterThan(0);
  });
});
