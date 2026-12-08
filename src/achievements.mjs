import {milestones,nextMilestone,unlockedMilestones} from './domain.mjs';
const thresholds=milestones.map(m=>m.hours);
const validHours=values=>Array.isArray(values)?thresholds.filter(n=>values.includes(n)):[];
export function achievementScope(student,start,end){return JSON.stringify([student,start,end])}
export function readAchievementJournal(value){
  if(!value||typeof value!=='object'||Array.isArray(value))return {};
  return Object.fromEntries(Object.entries(value).filter(([key,record])=>key.startsWith('[')&&record&&typeof record==='object').map(([key,record])=>{
    const earned=validHours(record.earned),celebrated=validHours(record.celebrated).filter(n=>earned.includes(n));
    return [key,{earned,celebrated,pending:validHours(record.pending).filter(n=>earned.includes(n)&&!celebrated.includes(n))}];
  }));
}
// Existing/imported hours are a baseline, not newly earned celebrations.
export function ensureAchievementBaseline(journal,scope,total){
  if(Object.hasOwn(journal,scope))return journal;
  const earned=thresholds.filter(n=>n<=total);
  return {...journal,[scope]:{earned,celebrated:[...earned],pending:[]}};
}
export function recordAchievementProgress(journal,scope,before,after){
  const baseline=ensureAchievementBaseline(journal,scope,before);
  const record=baseline[scope];
  const newlyEarned=unlockedMilestones(before,after).filter(m=>!record.earned.includes(m.hours)).map(m=>m.hours);
  return {...baseline,[scope]:{...record,earned:validHours([...record.earned,...newlyEarned]),pending:validHours([...record.pending,...newlyEarned])}};
}
// Claim before opening the modal: reloads, corrections and re-crossings cannot replay it.
export function claimNextAchievement(journal,scope){
  const record=journal[scope];
  const hours=record?.pending.find(n=>!record.celebrated.includes(n));
  if(!hours)return {journal,achievement:null};
  return {journal:{...journal,[scope]:{...record,celebrated:validHours([...record.celebrated,hours]),pending:record.pending.filter(n=>n!==hours)}},achievement:milestones.find(m=>m.hours===hours)};
}
export function milestoneProgress(total){
  const completed=Math.max(0,Number.isFinite(total)?total:0);
  const next=nextMilestone(completed);
  const start=next?next.hours-25:0;
  const end=next?next.hours:100;
  const value=Math.min(completed,end);
  return {next,start,end,value,percent:Math.max(0,Math.min(100,(value-start)/(end-start)*100)),remaining:next?Math.round((next.hours-completed)*100)/100:0};
}
export function flowerStage(total){return [...milestones].reverse().find(m=>total>=m.hours)||milestones[0]}
