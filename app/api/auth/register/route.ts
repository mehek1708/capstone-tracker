import {validSemesterId,semesterQuery} from '../../../../src/semester-links.mjs';
import {createClient} from '@supabase/supabase-js';
import {validateStudentRegistration} from '../../../../src/registration.mjs';
export async function POST(request:Request){
  if(process.env.ENABLE_LIVE_AUTH!=='true'||!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||!process.env.APP_URL)return Response.json({error:'Account creation is not enabled yet. This preview has not created an account or saved your details.'},{status:503});
  if(Number(request.headers.get('content-length')||0)>10000)return Response.json({error:'Request is too large.'},{status:413});
  let input;let semesterId='';try{const body=await request.text();if(body.length>10000)return Response.json({error:'Request is too large.'},{status:413});const parsed=JSON.parse(body);semesterId=validSemesterId(parsed.semesterId);input=validateStudentRegistration(parsed)}catch(error){return Response.json({error:(error as Error).message},{status:400})}
  const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error}=await db.auth.signUp({email:input.email,password:input.password,options:{emailRedirectTo:new URL('/auth/callback'+semesterQuery(semesterId),process.env.APP_URL).toString(),data:{student_registration:true,...(semesterId?{requested_semester:semesterId}:{}),first_name:input.firstName,last_name:input.lastName,student_id:input.studentId,course:input.courseNumber,course_name:input.courseName}}});
  if(error)return Response.json({error:'We could not create the account. Check your details or try again later.'},{status:400});
  return Response.json({message:'Check your student email for the verification link. If you already have an account, sign in or reset your password.'});
}
