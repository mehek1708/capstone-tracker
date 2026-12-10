import {createClient} from '@supabase/supabase-js';
import {mailReadiness} from './reminders.mjs';
import {createGmailProvider} from './gmail-provider.mjs';
export function mailDatabase(){const env=process.env;if(!env.NEXT_PUBLIC_SUPABASE_URL||!env.SUPABASE_SERVICE_ROLE_KEY)throw Error('Database is not configured');return createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}})}
export function deliveryStore(db:ReturnType<typeof mailDatabase>){return {
  async claim(key:string,payload:any,kind:string){const {data,error}=await db.rpc('claim_email_delivery',{p_key:key,p_payload:payload,p_kind:kind});if(error)throw Error('Email outbox is not ready');return data},
  async reserveWithoutRetry(claim:any){const {data,error}=await db.from('email_deliveries').update({status:'needs_review',last_error:'smtp_attempt_reserved'}).eq('id',claim.id).eq('lease_token',claim.lease_token).eq('status','sending').select('id').single();if(error||!data)throw Error('Could not reserve SMTP attempt')},
  async finish(claim:any,status:string,providerId:string|null,lastError:string|null){const {data,error}=await db.rpc('finish_email_delivery',{p_id:claim.id,p_token:claim.lease_token,p_status:status,p_provider_id:providerId,p_error:lastError});if(error||data!==true)throw Error('Could not record email status')}
}}
export async function sendWithResend(payload:any,key:string){
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
  if(!response.ok){const error:any=new Error('Email provider did not accept the request');error.code=`provider_${response.status}`;throw error}
  const data=await response.json();if(typeof data.id!=='string')throw Error('Email provider response was incomplete');return {id:data.id};
}
export function mailProvider(){return process.env.EMAIL_PROVIDER==='gmail'?createGmailProvider(process.env):sendWithResend}
export async function verifyMailConnection(){if(process.env.EMAIL_PROVIDER!=='gmail')throw Error('Gmail provider required');return createGmailProvider(process.env).verify()}
export async function requireSupervisor(request:Request){
  const auth=request.headers.get('authorization');const env=process.env;
  if(!auth?.startsWith('Bearer '))return {error:'Please sign in as an administrator.',status:401} as const;
  if(env.ENABLE_LIVE_AUTH!=='true'||!env.NEXT_PUBLIC_SUPABASE_URL||!env.NEXT_PUBLIC_SUPABASE_ANON_KEY)return {error:'Live accounts are not configured yet.',status:503} as const;
  const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error}=await db.auth.getUser(auth.slice(7));if(error||!user?.email_confirmed_at)return {error:'A verified administrator account is required.',status:401} as const;
  const role=await db.rpc('is_supervisor');if(role.error)return {error:'Could not verify administrator access.',status:503} as const;
  if(role.data!==true)return {error:'Administrator access is required.',status:403} as const;
  return {db,user} as const;
}
export function publicMailStatus(){const status=mailReadiness(process.env);return {configured:status.ready,provider:status.provider,mode:status.mode,databaseConfigured:!!(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY),senderConfigured:!!process.env.EMAIL_FROM,providerConfigured:status.providerValid&&(status.provider==='gmail'?!!(process.env.GMAIL_USER&&process.env.GMAIL_APP_PASSWORD):!!process.env.RESEND_API_KEY),urlConfigured:status.urlValid,schedulingSecretConfigured:!!process.env.CRON_SECRET,liveHoursReady:process.env.LIVE_HOURS_WORKSPACE_READY==='true'}}
