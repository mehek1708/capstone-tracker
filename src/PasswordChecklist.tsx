import {Check,X} from 'lucide-react';
import {passwordRequirements} from './registration.mjs';
export default function PasswordChecklist({password,confirmation,id='password-rules'}:{password:string;confirmation:string;id?:string}){
 const rules=[...passwordRequirements(password),{id:'match',label:'Passwords match',met:password.length>0&&confirmation.length>0&&password===confirmation}];
 return <ul id={id} className="password-checklist" aria-label="Password requirements">{rules.map(rule=><li key={rule.id} className={rule.met?'requirement-met':'requirement-unmet'}>{rule.met?<Check size={18} aria-hidden="true"/>:<X size={18} aria-hidden="true"/>}<span><span className="sr-only">{rule.met?'Met: ':'Not met: '}</span>{rule.label}</span></li>)}</ul>;
}
