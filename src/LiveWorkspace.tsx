'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Dashboard from './DemoDashboard';
import ThemeToggle from './ThemeToggle';
import {browserDatabase,liveAuthEnabled} from './supabase';
import {workspaceRequest} from './workspace-client';
import {validSemesterId,semesterQuery} from './semester-links.mjs';
import {milestones} from './domain.mjs';
import type {LiveSnapshot} from './workspace-types';
import type {Entry} from './data';
export default function LiveWorkspace(){
 const[snapshot,setSnapshot]=useState<LiveSnapshot|null>(null),[error,setError]=useState(''),[requestedSemester,setRequestedSemester]=useState('');
 const selected=useRef(''),serial=useRef(0);
 const load=useCallback(async(id=selected.current)=>{const call=++serial.current;const result=await workspaceRequest('/api/workspace'+(id?'?semester='+encodeURIComponent(id):'')) as LiveSnapshot;if(call===serial.current){selected.current=result.semester?.id||'';setSnapshot(result);setError('');setRequestedSemester(selected.current);const destination='/account'+semesterQuery(selected.current);if(window.location.pathname+window.location.search!==destination)window.history.replaceState(window.history.state,'',destination)}return result},[]);
 useEffect(()=>{const rawSemester=new URLSearchParams(window.location.search).get('semester');const requested=validSemesterId(rawSemester);if(rawSemester&&!requested){setError('This semester link is invalid. Open your available semesters to continue.');return}selected.current=requested;setRequestedSemester(requested);if(!liveAuthEnabled){setError('Live sign-in is not configured.');return}load().catch(e=>setError(e.message));const {data:{subscription}}=browserDatabase().auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){setSnapshot(null);setError('Your session ended. Please sign in again.')}});return()=>{serial.current++;subscription.unsubscribe()}},[load]);
 const refresh=useCallback(async()=>{await load()},[load]);
 const selectSemester=useCallback(async(id:string)=>{await load(id)},[load]);
 async function saveEntry(row:Entry,reason?:string){
  if(!snapshot?.semester)throw Error('Open your semester registration link to join before logging hours.');
  const old=snapshot.entries.find(e=>e.id===row.id);
  await workspaceRequest('/api/workspace',{action:reason?'correct':'entry',id:row.id,semester_id:snapshot.semester.id,date:row.date,start:row.start,end:row.end,description:row.description,comments:row.comments,...(reason&&old?{reason,expected:{day:old.date,clock_in:old.start+':00',clock_out:old.end+':00',description:old.description,comments:old.comments||''}}:{})});
  try{return (await load()).entries}catch{throw Error('Your record was saved, but the view could not refresh. Reload the page before making another change.')}
 }
 const claimAchievement=useCallback(async()=>{
  if(!selected.current)return null;
  const result=await workspaceRequest('/api/workspace',{action:'claim-achievement',semester_id:selected.current});
  return milestones.find(m=>m.hours===result.achievement?.hours)||null;
 },[]);
 if(!snapshot)return <main className="auth-page account-page"><div className="welcome-theme"><ThemeToggle/></div><section className="card account-card"><h1>Capstone.</h1>{error?<><p role="alert" className="error">{error}</p><a className="primary" href={'/sign-in'+semesterQuery(requestedSemester)}>Sign in</a><a className="text-btn" href="/account">View my available semesters</a><button className="text-btn" onClick={()=>load().catch(e=>setError(e.message))}>Try again</button></>:<p role="status">Opening your workspace…</p>}</section></main>;
 return <Dashboard key={snapshot.userId+':'+(snapshot.semester?.id||'none')} live={{snapshot,saveEntry,claimAchievement,refresh,selectSemester}}/>;
}
