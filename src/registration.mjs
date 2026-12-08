export const studentEmailDomain='northwestu.edu';
export function validateStudentRegistration(input){
  const clean={};
  for(const field of ['firstName','lastName','studentId','email','courseNumber','courseName']){
    if(typeof input[field]!=='string'||!input[field].trim())throw Error('Please complete every student detail.');
    clean[field]=input[field].trim();
    if(clean[field].length>200)throw Error('Keep each student detail within 200 characters.');
  }
  clean.email=clean.email.toLowerCase();
  if(!/^[^\s@]+@northwestu\.edu$/.test(clean.email))throw Error('Please use your @northwestu.edu student email.');
  validateNewPassword(input.password,input.confirmPassword);
  return {...clean,password:input.password};
}

export function passwordRequirements(password=''){
 return [
  {id:'length',label:'12–128 characters',met:password.length>=12&&password.length<=128},
  {id:'uppercase',label:'At least one uppercase letter (A–Z)',met:/[A-Z]/.test(password)},
  {id:'lowercase',label:'At least one lowercase letter (a–z)',met:/[a-z]/.test(password)},
  {id:'number',label:'At least one number (0–9)',met:/[0-9]/.test(password)},
  {id:'special',label:'At least one special character (such as !, @ or #)',met:/[^A-Za-z0-9\s]/u.test(password)},
 ];
}
export function validateNewPassword(password,confirmation){
 if(typeof password!=='string'||!passwordRequirements(password).every(rule=>rule.met))throw Error('Use 12–128 characters, including uppercase and lowercase letters, a number and a special character.');
 if(password!==confirmation)throw Error('Your passwords do not match.');
}
