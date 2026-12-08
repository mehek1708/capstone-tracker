import {semesterQuery} from './semester-links.mjs';
import {readApiResponse} from './api-response.mjs';
import {createClient,SupabaseClient} from '@supabase/supabase-js';
let client:SupabaseClient|undefined;
export const liveAuthEnabled=process.env.NEXT_PUBLIC_ENABLE_LIVE_AUTH==='true'&&!!process.env.NEXT_PUBLIC_SUPABASE_URL&&!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export function browserDatabase(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!url||!key)throw Error('Supabase is not configured.');if(!client)client=createClient(url,key);return client;}
export async function registerStudent(input:Record<string,string>){const response=await fetch('/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});return readApiResponse(response);}
export async function signIn(email:string,password:string){return browserDatabase().auth.signInWithPassword({email,password})}
export async function resetPassword(email:string,semesterId?:string,administrator=false){const target=new URL('/auth/reset'+semesterQuery(semesterId),window.location.origin);if(administrator)target.searchParams.set('role','administrator');return browserDatabase().auth.resetPasswordForEmail(email,{redirectTo:target.href})}
export async function signOut(){return browserDatabase().auth.signOut()}
export async function accountDetails(){const db=browserDatabase();const {data:{session}}=await db.auth.getSession();if(!session)throw Error('Please sign in to continue.');const response=await fetch('/api/auth/me',{headers:{Authorization:`Bearer ${session.access_token}`},cache:'no-store'});return readApiResponse(response);}
