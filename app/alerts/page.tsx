import { requireSession } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export default async function AlertsPage(){
 const s=await requireSession();
 const alerts=await prisma.alert.findMany({where:{orgId:s.orgId},orderBy:{createdAt:'desc'}});
 return <div className='card'><h1 className='font-semibold text-xl mb-2'>Alerts</h1>{alerts.map(a=><div key={a.id} className='border-t py-2'><div className='font-medium'>{a.title}</div><div className='text-sm text-slate-600'>{a.body}</div></div>)}</div>
}
