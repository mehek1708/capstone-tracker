'use client';
import {useEffect,useId,useRef} from 'react';
import {Sparkles,X} from 'lucide-react';
import AchievementFlower from './AchievementFlower';

type Achievement={hours:number;title:string};
export default function AchievementModal({achievement,onDismiss,onVisit}:{achievement:Achievement;onDismiss:()=>void;onVisit:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const title=useId(),description=useId();
  useEffect(()=>{
    const element=dialog.current;
    const previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow='hidden';
    return()=>{element?.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus()};
  },[]);
  return <dialog ref={dialog} className="card achievement-unlocked-modal" aria-labelledby={title} aria-describedby={description}
    onCancel={event=>{event.preventDefault();onDismiss()}}
    onClick={event=>{if(event.target!==event.currentTarget)return;const box=event.currentTarget.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)onDismiss()}}>
    <button autoFocus className="icon-button achievement-modal-close" aria-label="Close achievement celebration" onClick={onDismiss}><X size={19}/></button>
    <span className="achievement-modal-kicker"><Sparkles size={14}/>ACHIEVEMENT UNLOCKED</span>
    <div className="achievement-modal-art"><span className="achievement-modal-pearl" aria-hidden="true"/>
      <AchievementFlower hours={achievement.hours}/>
      <div className="achievement-sparkles" aria-hidden="true">{Array.from({length:6},(_,i)=><span key={i} style={{'--sparkle':i} as React.CSSProperties}>✧</span>)}</div>
    </div>
    <span className="achievement-modal-hours">{achievement.hours} HOURS OF MEANINGFUL EXPERIENCE</span>
    <h2 id={title}>{achievement.title}</h2>
    <p id={description}>{achievement.hours===100?'Your garden is in full bloom. A hundred hours of learning, growing, and making a difference.':'A little dedication, a beautiful new chapter. This flower is a reminder of how far you’ve grown.'}</p>
    <button className="primary" onClick={onVisit}>Visit your garden</button>
    <button className="text-btn achievement-modal-continue" onClick={onDismiss}>Keep growing</button>
  </dialog>;
}
