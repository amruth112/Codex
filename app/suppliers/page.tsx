import Link from 'next/link';
import { requireSession } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';

export default async function SuppliersPage(){
  const session = await requireSession();
  async function createSupplier(formData: FormData){
    'use server';
    const s = await requireSession();
    const legalName = String(formData.get('legalName'));
    const registrationNumber = String(formData.get('registrationNumber'));
    const country = String(formData.get('country'));
    const categoryId = String(formData.get('categoryId')||'') || null;
    const supplier = await prisma.supplier.create({data:{orgId:s.orgId,legalName,registrationNumber,country,categoryId,status:'ONBOARDING'}});
    redirect(`/suppliers/${supplier.id}`);
  }
  const [suppliers,categories] = await Promise.all([
    prisma.supplier.findMany({where:{orgId:session.orgId}, orderBy:{updatedAt:'desc'}}),
    prisma.supplierCategory.findMany({where:{orgId:session.orgId}})
  ]);
  return <div className='space-y-4'><form action={createSupplier} className='card grid grid-cols-4 gap-2'><input name='legalName' className='border p-2 rounded' placeholder='Legal name' required/><input name='registrationNumber' className='border p-2 rounded' placeholder='Registration #' required/><input name='country' className='border p-2 rounded' placeholder='Country' required/><select name='categoryId' className='border p-2 rounded'><option value=''>No category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><button className='col-span-4 bg-slate-900 text-white rounded p-2'>Create supplier</button></form><div className='card'><table className='w-full text-sm'><thead><tr><th>Name</th><th>Status</th><th>Country</th></tr></thead><tbody>{suppliers.map(s=><tr key={s.id} className='border-t'><td><Link className='underline' href={`/suppliers/${s.id}`}>{s.legalName}</Link></td><td>{s.status}</td><td>{s.country}</td></tr>)}</tbody></table></div></div>
}
