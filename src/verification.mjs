// Supabase validates the email token. A password is never requested here.
export async function finishEmailVerification(auth,address){
 const url=new URL(address),fragment=new URLSearchParams(url.hash.slice(1));
 if(url.searchParams.has('error')||fragment.has('error'))throw Error('This verification link has expired or is invalid. Request a new verification email.');
 let result=await auth.getSession();
 const token=url.searchParams.get('token_hash'),type=url.searchParams.get('type');
 if(token){
  if(!['signup','email'].includes(type))throw Error('Please open your account verification email.');
  result=await auth.verifyOtp({token_hash:token,type});
 }else if(!result.data?.session&&url.searchParams.get('code'))result=await auth.exchangeCodeForSession(url.searchParams.get('code'));
 if(result.error||!result.data?.session)throw Error('We could not complete verification. Please open the latest verification email or sign in if you already verified your account.');
 return result.data.session;
}
