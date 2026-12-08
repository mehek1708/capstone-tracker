export function signInError(error){
 if(error?.code==='invalid_credentials')return 'The email and password do not match. Use this account’s current password, or choose “Forgot your password?” to reset it.';
 if(error?.code==='email_not_confirmed')return 'Verify your email using the link in your inbox before signing in.';
 if(error?.status===429||['over_request_rate_limit','over_email_send_rate_limit'].includes(error?.code))return 'Too many attempts. Please wait before trying again.';
 if(error?.name==='AuthRetryableFetchError')return 'We could not reach the sign-in service. Check your connection and try again.';
 return 'The sign-in service could not complete this request. Please try again shortly.';
}
