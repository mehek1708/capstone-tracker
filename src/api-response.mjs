// Never parse a missing route or an HTML error page as account JSON.
export async function readApiResponse(response){
  const type=response.headers.get('content-type')||'';
  if(response.status===404||!type.toLowerCase().includes('application/json')){
    throw Error('The website’s account service is unavailable. Please restart the website server and try again.');
  }
  let result;
  try{result=await response.json()}catch{throw Error('The account service returned an incomplete response. Please try again.');}
  if(!result||typeof result!=='object'||Array.isArray(result))throw Error('The account service returned an unexpected response. Please try again.');
  if(!response.ok)throw Error(typeof result.error==='string'?result.error:'We could not verify your account. Please try again.');
  return result;
}
