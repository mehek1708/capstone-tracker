'use client';
import {useEffect,useState} from 'react';
import {GraduationCap,Check,Eye,EyeOff,ShieldCheck,CheckCircle2} from 'lucide-react';
import {validSemesterId,semesterQuery} from './semester-links.mjs';
import {signInError} from './auth-errors.mjs';
import PasswordChecklist from './PasswordChecklist';
import ThemeToggle from './ThemeToggle';
import {demoNavigationEnabled} from './runtime.mjs';
import {validateStudentRegistration} from './registration.mjs';
import {accountDetails,liveAuthEnabled,registerStudent,resetPassword,signIn,signOut} from './supabase';
export default function AuthScreen({mode='sign-in',administrator=false}:{mode?:'sign-in'|'register'|'forgot';administrator?:boolean}){
  const[forgot,setForgot]=useState(mode==='forgot');const[visible,setVisible]=useState(false);const[busy,setBusy]=useState(false);const[error,setError]=useState('');const[message,setMessage]=useState('');
  const[semester,setSemester]=useState('');
  const[courseDetails,setCourseDetails]=useState({code:'EDUC 4291',name:'Education Studies Capstone'});
  useEffect(()=>{const params=new URLSearchParams(window.location.search);const id=validSemesterId(params.get('semester'));setSemester(id);if(id){const code=params.get('course_code')?.trim(),name=params.get('course_name')?.trim();if(code&&name&&code.length<=200&&name.length<=200)setCourseDetails({code,name})}},[]);
  const query=semesterQuery(semester);
  const[password,setPassword]=useState(''),[confirmation,setConfirmation]=useState('');
  const registering=mode==='register';
  async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setError('');setMessage('');const values=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;
    try{
      if(registering)validateStudentRegistration(values);
      else if(!administrator&&!/^[^\s@]+@northwestu\.edu$/i.test(values.email.trim()))throw Error('Please use your @northwestu.edu student email.');
      if(!liveAuthEnabled){setError('This is a sign-in preview. Live accounts are not enabled yet; no account has been created and your details have not been saved.');return}
      setBusy(true);
      if(registering){const result=await registerStudent({...values,semesterId:semester});setMessage(result.message);(e.target as HTMLFormElement).reset();setPassword('');setConfirmation('');return}
      if(forgot){const {error}=await resetPassword(values.email.trim(),semester,administrator);if(error)throw error;setMessage('If this email has an account, you’ll receive a password reset link.');return}
      const {error}=await signIn(values.email.trim(),values.password);if(error)throw Error(signInError(error));
      try{const account=await accountDetails();if(administrator&&account.role!=='supervisor'){await signOut();throw Error('This account does not have administrator access. Please use student sign-in.')}window.location.assign('/account'+query)}catch(err){await signOut();throw err}
    }catch(err){setError((err as Error).message)}finally{setBusy(false)}
  }
  return <main className="auth-page auth-single"><header className="auth-top"><a className="brand" href="/" aria-label="Capstone home"><span className="brand-mark"><GraduationCap size={27}/></span><span>Capstone<span className="brand-dot">.</span></span></a><ThemeToggle/></header><div className="auth-layout"><section className="card auth-form-card"><div className="auth-heading"><span className="auth-kind"><ShieldCheck size={14}/>{administrator?'ADMINISTRATOR ACCESS':'STUDENT WORKSPACE'}</span><h1>{registering?'Create your student account':forgot?'Reset your password':administrator?'Administrator sign in':'Student sign in'}</h1><p>{registering?'Enter your details once. Your journey stays with you.':forgot?'We’ll send a reset link to your account email.':'Sign in to continue your field experience journey.'}</p></div>
    {!liveAuthEnabled&&<div className="auth-preview-note"><span>Design preview</span><p>Accounts are not enabled yet. Use sample details to explore this form.</p></div>}
    {message?<div className="auth-success" role="status"><CheckCircle2 size={32}/><h3>{registering?'Check your inbox.':'A little help is on its way.'}</h3><p>{message}</p><a className="primary" href={(administrator?'/admin/sign-in':'/sign-in')+query}>Back to sign in</a></div>:<form className="auth-form" onSubmit={submit}>
      {registering&&<><label>First name<input autoComplete="given-name" name="firstName" required maxLength={200} placeholder="First name"/></label><label>Last name<input autoComplete="family-name" name="lastName" required maxLength={200} placeholder="Last name"/></label><label className="full">Student ID<input name="studentId" required maxLength={200} placeholder="Your student ID" autoComplete="off"/></label></>}
      <label className="full">{administrator?'Administrator email':'Student email'}<input type="email" autoComplete="email" name="email" required maxLength={200} placeholder={administrator?'Your administrator email':'you@northwestu.edu'} pattern={administrator?undefined:'[^\\s@]+@[Nn][Oo][Rr][Tt][Hh][Ww][Ee][Ss][Tt][Uu]\\.[Ee][Dd][Uu]'} title={administrator?'Enter your administrator email':'Use your @northwestu.edu student email'}/>{!administrator&&<small>Use your @northwestu.edu address.</small>}</label>
      {registering&&<><label>Course number<input name="courseNumber" required maxLength={200} value={courseDetails.code} onChange={e=>setCourseDetails(current=>({...current,code:e.target.value}))} placeholder="Enter your course number" autoComplete="off"/></label><label>Course name<input name="courseName" required maxLength={200} value={courseDetails.name} onChange={e=>setCourseDetails(current=>({...current,name:e.target.value}))} placeholder="Enter your course name" autoComplete="off"/></label></>}
      {!forgot&&<><label className="full">Password<div className="password-field"><input type={visible?'text':'password'} autoComplete={registering?'new-password':'current-password'} name="password" onChange={e=>setPassword(e.target.value)} aria-describedby={registering?'password-rules':undefined} required minLength={registering?12:undefined} maxLength={128} placeholder={registering?'At least 12 characters':'Your password'}/><button type="button" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>{registering&&<label className="full">Confirm password<input name="confirmPassword" onChange={e=>setConfirmation(e.target.value)} aria-describedby="password-rules" type={visible?'text':'password'} autoComplete="new-password" minLength={12} maxLength={128} required placeholder="Enter your password again"/></label>}</>}
      {registering&&<div className="full"><PasswordChecklist password={password} confirmation={confirmation}/></div>}
      {!registering&&!forgot&&<button type="button" className="text-btn forgot-link full" onClick={()=>{setForgot(true);setError('')}}>Forgot your password?</button>}
      {error&&<p className="error full" role="alert">{error}</p>}
      <button className="primary auth-submit full" disabled={busy} type="submit">{busy?'Please wait…':registering?'Create student account':forgot?'Send reset link':'Sign in'}{!busy&&<Check size={16}/>}</button>
      {forgot&&<button className="text-btn full" type="button" onClick={()=>{setForgot(false);setError('')}}>Back to sign in</button>}
    </form>}
    <div className="auth-links">{registering?<p>Already part of the journey? <a href={'/sign-in'+query}>Sign in</a></p>:!administrator&&<p>New here? <a href={'/register'+query}>Create your student account</a></p>}{demoNavigationEnabled&&<a className="demo-entry" href="/">Explore the fictional design demo</a>}</div><div className="auth-role-link">{administrator?<p>Are you a student? <a href={'/sign-in'+query}>Sign in here</a></p>:<p>Not a student? If you’re an administrator, <a href={'/admin/sign-in'+query}>sign in here</a>.</p>}{administrator&&<small>Administrator access is assigned by the school. There is no public administrator registration.</small>}</div></section></div><footer className="auth-footer">Northwest University · School of Education<span>Growing with purpose.</span></footer></main>
}
