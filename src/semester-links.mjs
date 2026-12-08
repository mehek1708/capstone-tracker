export function validSemesterId(value){return typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)?value.toLowerCase():''}
export function semesterQuery(value){const id=validSemesterId(value);return id?'?semester='+id:''}
export function semesterLink(value){const id=validSemesterId(value);return id?'/semester/'+id:'/account'}
export function semesterExportName(name){const label=String(name).normalize('NFKD').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90).toLowerCase();return 'capstone-'+(label||'records')+'.xlsx'}
export function semesterRegistrationLink(semester){
 const id=validSemesterId(semester?.id);if(!id)return '/register';
 const params=new URLSearchParams({semester:id});
 for(const key of ['course_code','course_name'])if(typeof semester[key]==='string'&&semester[key].trim().length<=200)params.set(key,semester[key].trim());
 return '/register?'+params.toString();
}
