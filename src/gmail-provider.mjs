import {createHash} from 'node:crypto';
import nodemailer from 'nodemailer';
import {gmailConfiguration} from './gmail-config.mjs';
export function createGmailProvider(env,transportFactory=nodemailer.createTransport){
 const config=gmailConfiguration(env);
 const transport=()=>{
  if(!config.valid)throw Object.assign(Error('Gmail configuration is incomplete'),{code:'gmail_configuration'});
  return transportFactory({host:'smtp.gmail.com',port:465,secure:true,auth:{user:config.user,pass:config.password},tls:{rejectUnauthorized:true,minVersion:'TLSv1.2'},connectionTimeout:8000,greetingTimeout:8000,socketTimeout:12000,logger:false,debug:false,disableFileAccess:true,disableUrlAccess:true});
 };
 const send=async(payload,key)=>{
  if(!config.valid)throw Object.assign(Error('Gmail configuration is incomplete'),{code:'gmail_configuration'});
  if(!Array.isArray(payload.to)||payload.to.length!==1||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(payload.to[0]))throw Object.assign(Error('One recipient is required'),{code:'gmail_recipient'});
  const connection=transport();
  try{
   const id=`<capstone-${createHash('sha256').update(key).digest('hex')}@gmail.com>`;
   const result=await connection.sendMail({from:config.from,to:payload.to,subject:payload.subject,text:payload.text,html:payload.html,messageId:id,disableFileAccess:true,disableUrlAccess:true});
   if(!result.accepted?.length||result.rejected?.length)throw Error('Recipient not accepted');
   return {id:result.messageId||id};
  }catch{throw Object.assign(Error('Gmail did not confirm delivery acceptance'),{code:'gmail_send_uncertain'})}
  finally{connection.close()}
 };
 // SMTP has no provider-side idempotency guarantee. Persist a no-retry reservation
 // before contacting Gmail; a timeout/crash must never trigger a blind resend.
 send.verify=async()=>{const connection=transport();try{await connection.verify();return true}catch{throw Error('Gmail connection could not be verified')}finally{connection.close()}};
 send.idempotent=false;
 return send;
}
