import {createClient} from '@supabase/supabase-js';
export async function GET(request:Request){
  const headers={'Cache-Control':'no-store'};
  if(process.env.ENABLE_LIVE_AUTH!=='true'||!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)return Response.json({error:'Live sign-in is not enabled yet.'},{status:503,headers});
  const authorization=request.headers.get('authorization');if(!authorization?.startsWith('Bearer '))return Response.json({error:'Please sign in to continue.'},{status:401,headers});
  const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error}=await db.auth.getUser(authorization.slice(7));if(error||!user?.email_confirmed_at)return Response.json({error:'Please sign in with a verified account.'},{status:401,headers});
  const {data:supervisor,error:roleError}=await db.rpc('is_supervisor');if(roleError)return Response.json({error:'Account access could not be verified.'},{status:503,headers});
  if(supervisor)return Response.json({role:'supervisor',email:user.email},{headers});
  const {data:profile,error:profileError}=await db.from('profiles').select('first_name,last_name,email,student_id,course,course_name').eq('id',user.id).single();if(profileError||!profile)return Response.json({error:'Your student profile needs to be completed by the school administrator.'},{status:403,headers});
  return Response.json({role:'student',profile},{headers});
}
