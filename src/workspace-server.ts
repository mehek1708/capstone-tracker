import {createClient} from '@supabase/supabase-js';
export async function requireAccount(request:Request){
 const env=process.env,authorization=request.headers.get('authorization');
 if(!authorization?.startsWith('Bearer '))return {error:'Please sign in to continue.',status:401} as const;
 if(env.ENABLE_LIVE_AUTH!=='true'||!env.NEXT_PUBLIC_SUPABASE_URL||!env.NEXT_PUBLIC_SUPABASE_ANON_KEY)return {error:'Live accounts are not configured.',status:503} as const;
 const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error}=await db.auth.getUser(authorization.slice(7));
 if(error||!user?.email_confirmed_at)return {error:'A verified account is required. Please sign in again.',status:401} as const;
 const role=await db.rpc('is_supervisor');if(role.error)return {error:'Could not verify account permissions.',status:503} as const;
 return {db,user,role:role.data===true?'supervisor' as const:'student' as const};
}
export async function allRows(query:any){const rows:any[]=[];for(let offset=0;;offset+=500){const page=await query.range(offset,offset+499);if(page.error)throw page.error;rows.push(...page.data);if(page.data.length<500)return rows}}
export function publicDatabaseError(error:any){
 if(error?.code==='23P01')return 'This time overlaps an existing submission. Refresh and choose another time.';
 if(error?.code==='23505')return 'This record already exists. Refresh to see the latest version.';
 if(error?.code==='42501')return 'You do not have permission to change this record.';
 if(error?.message==='Student registration is closed')return 'Student registration is currently closed. Please contact the school to open registration.';
 if(error?.message==='This semester is not open for joining')return 'This semester has ended or is unavailable. Please use the current semester link.';
 if(error?.message==='Verified university student required')return 'This student needs to verify their @northwestu.edu email before enrollment.';
 if(error?.message==='A semester with saved experiences cannot change its course')return 'This semester already has saved experiences. Create a new semester to use a different course.';
 if(error?.message==='Semester dates would exclude existing records')return 'These dates would exclude saved experiences. Keep those dates or create a separate semester.';
 if(error?.message==='Record changed; refresh before correcting')return 'Another change was saved first. Refresh the record before correcting it.';
 if(error?.code==='P0001')return 'The record changed or failed validation. Refresh and check the semester, times and correction reason.';
 if(error?.code==='PGRST202'||error?.code==='42P01')return 'The latest live workspace database updates need to be applied. Please contact the site administrator.';
 return 'The database could not save this change. Your existing records have been preserved.';
}
