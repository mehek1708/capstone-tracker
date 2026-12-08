import {browserDatabase} from './supabase';
import {readApiResponse} from './api-response.mjs';
export async function workspaceRequest(path='/api/workspace',body?:Record<string,unknown>){
 const {data:{session}}=await browserDatabase().auth.getSession();
 if(!session)throw Error('Please sign in to continue.');
 const response=await fetch(path,{method:body?'POST':'GET',headers:{Authorization:`Bearer ${session.access_token}`,'Content-Type':'application/json'},cache:'no-store',...(body?{body:JSON.stringify(body)}:{})});
 return readApiResponse(response);
}
