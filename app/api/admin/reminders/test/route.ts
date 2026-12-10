import {requireSupervisor,mailDatabase,deliveryStore,mailProvider} from '../../../../../src/mail-server';
import {mailReadiness,reminderMessage,deliverEmail} from '../../../../../src/reminders.mjs';
export async function POST(request:Request){
 const headers={'Cache-Control':'no-store'};const access=await requireSupervisor(request);
 if('error' in access)return Response.json({error:access.error},{status:access.status,headers});
 const ready=mailReadiness(process.env);if(!ready.ready||ready.mode==='off')return Response.json({error:'Email sending is not configured. Finish the setup checklist first.'},{status:503,headers});
 // Never accept a recipient address from the request. The test goes only to this
 // verified school-assigned supervisor; no student records enter the message.
 const recipient=access.user.email;if(!recipient)return Response.json({error:'Your account needs a verified email.'},{status:400,headers});
 try{const result=await deliverEmail({key:`test-${access.user.id}-${Math.floor(Date.now()/300000)}`,kind:'test',payload:reminderMessage({from:process.env.EMAIL_FROM,to:recipient,completed:62.5,url:new URL('/account',process.env.APP_URL).href,test:true}),store:deliveryStore(mailDatabase()),provider:mailProvider()});return Response.json({status:result.status,message:result.status==='accepted'?'Test accepted by the email provider. Check your inbox.':result.status==='skipped'?'A test was already requested recently. Please check your inbox.':result.status==='review'?'Gmail acceptance is uncertain. Check the sender’s Sent folder and delivery status before requesting another test.':'Test was not accepted yet. Check delivery status and retry.'},{status:result.status==='retry'||result.status==='review'?502:200,headers})}catch{return Response.json({error:'Test email could not be completed. Check database migrations and provider setup.'},{status:502,headers})}
}
