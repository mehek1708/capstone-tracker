const shortDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const monthDay=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
export function formatDate(value,options){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return 'Date not set';
  const date=new Date(value+'T12:00:00Z');
  if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value)return 'Date not set';
  return options?new Intl.DateTimeFormat('en-US',{...options,timeZone:'UTC'}).format(date):shortDate.format(date);
}
export function semesterDateRange(start,end){
  if(formatDate(start)==='Date not set'||formatDate(end)==='Date not set')return 'Dates not set';
  const from=start.slice(0,4)===end.slice(0,4)?monthDay.format(new Date(start+'T12:00:00Z')):formatDate(start);
  return `${from} – ${formatDate(end)}`;
}
export function progressPercentage(hours,goal=100){
  if(!Number.isFinite(hours)||!Number.isFinite(goal)||goal<=0)return 0;
  return Math.round(Math.min(100,Math.max(0,hours/goal*100))*100)/100;
}
