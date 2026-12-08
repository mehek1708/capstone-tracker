'use client';
import {useEffect,type RefObject} from 'react';
import {scrollSceneFrame} from './scroll-scenes.mjs';

// Progress follows scroll position directly: no timer, scroll hijacking or delayed easing.
export default function useScrollScenes(root:RefObject<HTMLElement|null>,enabled:boolean,sceneKey:string){
 useEffect(()=>{
  const element=root.current;if(!element||!enabled)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=Array.from(element.querySelectorAll<HTMLElement>(':scope > .page-header, :scope > .admin-stats, :scope > .supervisor-insights, :scope > .student-statistics, :scope > .dashboard-grid, :scope > .achievement-garden, :scope > .reflection-strip, :scope > .records, :scope > .calendar-page, :scope > .settings'));
  let frame=0;
  const clear=()=>scenes.forEach(scene=>{scene.classList.remove('scroll-scene');scene.style.removeProperty('--scene-opacity');scene.style.removeProperty('--scene-filter');scene.style.removeProperty('--scene-y')});
  const update=()=>{
   frame=0;if(motion.matches){clear();return}
   const height=window.innerHeight;
   const readings=scenes.map(scene=>{const rect=scene.getBoundingClientRect();const offset=parseFloat(scene.style.getPropertyValue('--scene-y'))||0;return {scene,rect:{top:rect.top-offset,bottom:rect.bottom-offset,height:rect.height}}});
   for(const {scene,rect} of readings){
    const progress=scrollSceneFrame(rect,height);
    scene.classList.add('scroll-scene');
    scene.style.setProperty('--scene-opacity',String(progress.opacity));
    scene.style.setProperty('--scene-filter',progress.blur>.01?`blur(${progress.blur}px)`:'none');
    scene.style.setProperty('--scene-y',`${progress.y}px`);
   }
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);motion.addEventListener('change',schedule);const observer=new ResizeObserver(schedule);scenes.forEach(scene=>observer.observe(scene));schedule();
  return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);motion.removeEventListener('change',schedule);clear()};
 },[root,enabled,sceneKey]);
}
