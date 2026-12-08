'use client';
import {useEffect,useState} from 'react';
import {Copy} from 'lucide-react';
import {semesterRegistrationLink} from './semester-links.mjs';
import type {SemesterRecord} from './workspace-types';
export default function SemesterRegistrationLink({semester,registrationOpen}:{semester:SemesterRecord;registrationOpen:boolean}){
 const[origin,setOrigin]=useState(''),[copied,setCopied]=useState(false),[error,setError]=useState('');
 useEffect(()=>{setOrigin(window.location.origin)},[]);
 const path=semesterRegistrationLink(semester),address=origin+path;
 useEffect(()=>{setCopied(false);setError('')},[address]);
 return <div className="semester-registration-link"><label>Student registration link<input aria-label="Student registration link" readOnly value={address} onFocus={e=>e.currentTarget.select()}/></label><button type="button" className="secondary" disabled={!origin} onClick={async()=>{try{await navigator.clipboard.writeText(address);setCopied(true);setError('')}catch{setError('Select the address and copy it with Command+C or Control+C.')}}}><Copy size={16}/>{copied?'Copied!':'Copy link'}</button><small>Share this link for {semester.name}. {registrationOpen?'Students enter their details, verify their university email, and automatically join this semester.':'Registration is currently closed. Open it under Semesters before asking students to register.'}</small>{error&&<small role="status">{error}</small>}<span role="status" className="copy-link-status">{copied?'Registration link copied.':''}</span></div>;
}
