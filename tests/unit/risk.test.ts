import { describe, expect, it } from 'vitest';
import { computeRisk } from '@/lib/services/risk';

describe('risk scoring', () => {
  it('returns high score for poor signals', () => {
    const result = computeRisk({ completenessPct: 30, expiringSoonCount: 4, criticalMissingCount: 2, criticalityTier: 'high', staleReviewDays: 200, negativeFindings: 3 });
    expect(result.score).toBeGreaterThan(70);
    expect(result.band).toBe('CRITICAL');
  });

  it('returns low score for healthy supplier', () => {
    const result = computeRisk({ completenessPct: 100, expiringSoonCount: 0, criticalMissingCount: 0, criticalityTier: 'low', staleReviewDays: 10, negativeFindings: 0 });
    expect(result.band).toBe('LOW');
  });
});
