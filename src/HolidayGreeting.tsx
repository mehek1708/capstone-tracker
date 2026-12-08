'use client';
import {useEffect,useId,useRef} from 'react';
import {Leaf,X} from 'lucide-react';
import AchievementFlower from './AchievementFlower';
import {calendarSource} from './academic-holidays.mjs';
type Holiday={date:string;title:string;message:string};
export default function HolidayGreeting({holiday,onDismiss}:{holiday:Holiday;onDismiss:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId(),description=useId();
 useEffect(()=>{const element=dialog.current,previous=document.activeElement as HTMLElement|null;const overflow=document.body.style.overflow;element?.showModal();document.body.style.overflow='hidden';return()=>{element?.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus()}},[]);
 return <dialog ref={dialog} className="card achievement-unlocked-modal holiday-greeting" aria-labelledby={title} aria-describedby={description} onCancel={event=>{event.preventDefault();onDismiss()}} onClick={event=>{if(event.target!==event.currentTarget)return;const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)onDismiss()}}>
 <button autoFocus className="icon-button achievement-modal-close" aria-label="Close holiday message" onClick={onDismiss}><X size={19}/></button>
 <span className="achievement-modal-kicker"><Leaf size={14}/>A LITTLE PAUSE</span>
 <div className="holiday-greeting-art" aria-hidden="true"><AchievementFlower hours={75}/></div>
 <h2 id={title}>{holiday.title}</h2><p id={description}>{holiday.message}</p>
 <p className="holiday-greeting-note">No missing-hours reminder is scheduled for this academic holiday. You can still log any experience you complete.</p>
 <button className="primary" onClick={onDismiss}>Continue to my workspace</button>
 <a className="text-btn" href={calendarSource} target="_blank" rel="noreferrer">University academic calendar</a>
 </dialog>;
}
