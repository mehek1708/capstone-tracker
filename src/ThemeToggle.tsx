'use client';
import {useEffect,useRef,useState} from 'react';
import {Sun,Moon,Monitor,Check} from 'lucide-react';
import {resolveTheme,themeKey,validTheme,ThemePreference} from './theme';

export default function ThemeToggle(){
  const [preference,setPreference]=useState<ThemePreference>('system');
  const [dark,setDark]=useState(false);
  const [open,setOpen]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-color-scheme: dark)');
    let selected:ThemePreference='system';
    try{selected=validTheme(localStorage.getItem(themeKey))}catch{}
    function apply(value:ThemePreference){
      selected=value;setPreference(value);
      const resolved=resolveTheme(value,media.matches);
      setDark(resolved==='dark');
      document.documentElement.dataset.theme=resolved;
      document.documentElement.style.colorScheme=resolved;
    }
    apply(selected);
    const systemChanged=()=>apply(selected);
    const storageChanged=(e:StorageEvent)=>{if(e.key===themeKey||e.key===null)apply(validTheme(e.newValue))};
    const preferenceChanged=(e:Event)=>apply((e as CustomEvent<ThemePreference>).detail);
    media.addEventListener('change',systemChanged);
    window.addEventListener('storage',storageChanged);
    window.addEventListener('capstone-theme-change',preferenceChanged);
    return()=>{media.removeEventListener('change',systemChanged);window.removeEventListener('storage',storageChanged);window.removeEventListener('capstone-theme-change',preferenceChanged)};
  },[]);
  useEffect(()=>{
    if(!open)return;
    const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)};
  },[open]);
  function choose(value:ThemePreference){
    try{localStorage.setItem(themeKey,value)}catch{}
    window.dispatchEvent(new CustomEvent('capstone-theme-change',{detail:value}));
  }
  return <div className="theme-control" ref={root} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false)}}>
    <button className="theme-trigger" ref={trigger} aria-label="Choose appearance" aria-expanded={open} aria-controls="theme-options" onClick={()=>setOpen(!open)} title={`Appearance: ${preference}`}>
      {dark?<Moon size={18}/>:<Sun size={18}/>}<span className="theme-trigger-label">Appearance</span>
    </button>
    {open&&<div id="theme-options" className="theme-popover"><fieldset><legend>Appearance</legend><p>A little more you.</p>
      {([['light','Light',Sun],['dark','Dark',Moon],['system','System',Monitor]] as const).map(([value,label,Icon])=><label className="theme-option" key={value}>
        <input type="radio" name="appearance" value={value} checked={preference===value} onChange={()=>choose(value)}/><Icon size={17}/><span>{label}{value==='system'&&<small>Match your device</small>}</span>{preference===value&&<Check className="theme-selected" size={16}/>}
      </label>)}
    </fieldset></div>}
  </div>;
}
