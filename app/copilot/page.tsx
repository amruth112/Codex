import { requireSession } from '@/lib/auth/session';
import { answerCopilot } from '@/lib/services/copilot';

export default async function CopilotPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const s = await requireSession();
  const { q } = await searchParams;
  const result = q ? await answerCopilot(s.orgId, q) : null;
  return <div className='space-y-4'><form className='card'><input name='q' className='w-full border rounded p-2' placeholder='Which suppliers are missing insurance documents?' /></form>{result && <div className='card space-y-2'><h2 className='font-semibold'>Answer</h2><p>{result.answer}</p><h3 className='font-medium'>Evidence</h3><pre className='bg-slate-100 p-2 rounded text-xs overflow-auto'>{JSON.stringify(result.evidence,null,2)}</pre><h3 className='font-medium'>Recommended actions</h3><ul className='list-disc pl-5'>{result.recommendedActions.map((r)=><li key={r}>{r}</li>)}</ul></div>}</div>;
}
