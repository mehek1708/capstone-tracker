'use client';
import {useEffect,useRef,useState} from 'react';
import {browserDatabase} from './supabase';
import {finishEmailVerification} from './verification.mjs';
import {semesterQuery,validSemesterId} from './semester-links.mjs';
import ThemeToggle from './ThemeToggle';
export default function VerificationCallback(){
 const[error,setError]=useState(''),[semester,setSemester]=useState('');const pending=useRef<Promise<unknown>|null>(null);
 useEffect(()=>{
  let cancelled=false;const id=validSemesterId(new URLSearchParams(window.location.search).get('semester'));setSemester(id);
  if(!pending.current)pending.current=finishEmailVerification(browserDatabase().auth,window.location.href);
  pending.current.then(()=>{if(!cancelled)window.location.replace('/account'+semesterQuery(id))}).catch(e=>{if(!cancelled)setError(e.message)});
  return()=>{cancelled=true};
 },[]);
 return <main className="auth-page account-page"><div className="welcome-theme"><ThemeToggle/></div><section className="card account-card"><h1>Capstone</h1>{error?<><p role="alert" className="error">{error}</p><a className="primary" href={'/sign-in'+semesterQuery(semester)}>Go to sign in</a></>:<p role="status">Verifying your email and opening your workspace…</p>}</section></main>;
}
