'use client';
import {useId,useState} from 'react';
import {CalendarDays,Leaf} from 'lucide-react';
import {formatDate} from './display.mjs';
type Day={date:string;day:string;hours:number};
export default function WeeklyActivity({week,weekly,scale,onLog}:{week:Day[];weekly:number;scale:number;onLog:()=>void}){
  const [active,setActive]=useState<string|null>(null);const id=useId();
  return <section className="card weekly-card"><div className="card-heading"><span className="card-kicker"><CalendarDays size={17}/>Weekly rhythm</span><span className="soft-label">This week</span></div>
    <div className="weekly-total"><strong>{weekly}<span>hours of impact</span></strong><span className="growth"><Leaf size={14}/>Keep growing</span></div>
    <div className="chart premium-chart"><div className="y-axis">{[scale,scale*2/3,scale/3,0].map((v,i)=><span key={i}>{Math.round(v*10)/10} h</span>)}</div>
    <div className="bars">{week.map((day,index)=><div className="bar-col" key={day.date}
      onPointerEnter={event=>{if(event.pointerType!=='touch')setActive(day.date)}}
      onPointerLeave={event=>{if(!event.currentTarget.contains(document.activeElement))setActive(null)}}
      onFocus={()=>setActive(day.date)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setActive(null)}}>
      <div className="bar-track"><button className={`bar bar-${index}`} style={{height:`${day.hours/scale*100}%`}}
        aria-label={`${formatDate(day.date,{weekday:'long',month:'long',day:'numeric'})}: ${day.hours} hours logged`}
        aria-describedby={active===day.date?`${id}-${day.date}`:undefined}
        onKeyDown={event=>{if(event.key==='Escape'){event.preventDefault();setActive(null)}}}
        onClick={()=>setActive(day.date)}>
        <span className="chart-tooltip" role="tooltip" id={`${id}-${day.date}`} hidden={active!==day.date} data-visible={active===day.date}>
          <strong>{day.hours} {day.hours===1?'hour':'hours'} logged</strong>{formatDate(day.date,{weekday:'short',month:'short',day:'numeric'})}
        </span>
        {day.hours>0&&<span className="bar-value" aria-hidden="true">{day.hours}</span>}
      </button></div><span>{day.day}</span></div>)}</div></div>
    {weekly===0?<div className="chart-empty"><Leaf size={18}/><p>A fresh week, full of possibility.<button className="text-btn" onClick={onLog}>Log your first experience</button></p></div>:<div className="chart-note"><span className="blue-dot"/>Your field experience hours<span>One day at a time.</span></div>}
  </section>;
}
