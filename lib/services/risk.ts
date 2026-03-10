export type RiskInput = {
  completenessPct: number;
  expiringSoonCount: number;
  criticalMissingCount: number;
  criticalityTier: 'low' | 'medium' | 'high';
  staleReviewDays: number;
  negativeFindings: number;
};

export function computeRisk(input: RiskInput) {
  let score = 0;
  score += Math.round((100 - input.completenessPct) * 0.25);
  score += Math.min(20, input.expiringSoonCount * 5);
  score += Math.min(25, input.criticalMissingCount * 10);
  score += input.criticalityTier === 'high' ? 15 : input.criticalityTier === 'medium' ? 8 : 3;
  score += input.staleReviewDays > 180 ? 10 : input.staleReviewDays > 90 ? 5 : 0;
  score += Math.min(20, input.negativeFindings * 5);
  score = Math.max(0, Math.min(100, score));
  const band = score >= 75 ? 'CRITICAL' : score >= 55 ? 'HIGH' : score >= 30 ? 'MEDIUM' : 'LOW';
  const factors = [
    `Documentation completeness: ${input.completenessPct}%`,
    `${input.expiringSoonCount} docs expiring soon`,
    `${input.criticalMissingCount} critical gaps`
  ];
  return { score, band, factors };
}
