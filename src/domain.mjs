export function hours(start,end){if(!/^\d{2}:\d{2}$/.test(start)||!/^\d{2}:\d{2}$/.test(end))throw Error('Enter both times.');const mins=t=>{const[h,m]=t.split(':').map(Number);if(h>23||m>59)throw Error('Invalid time.');return h*60+m};const n=mins(end)-mins(start);if(n<=0)throw Error('Clock-out must be after clock-in on the same day.');return Math.round(n/60*100)/100;}
export function validateEntry(entry,entries){if(typeof entry.description!=='string'||!entry.description.trim())throw Error('Please describe what you were working on.');if(entry.description.length>2000)throw Error('Keep your work description within 2,000 characters.');const n=hours(entry.start,entry.end);if(!entry.date||entry.date>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date()))throw Error('Choose today or an earlier date.');if(entries.some(e=>e.id!==entry.id&&e.student===entry.student&&e.date===entry.date&&entry.start<e.end&&entry.end>e.start))throw Error('This time overlaps an existing submission.');return n;}
export const totalFor=(entries,id)=>Math.round(entries.filter(e=>e.student===id).reduce((s,e)=>s+hours(e.start,e.end),0)*100)/100;

export const milestones=[
  {hours:25,title:'The beginning',stage:'beginning',image:'/achievements/soft-glass-beginning.png',alt:'Closed soft pink-lavender opalescent glass bud'},
  {hours:50,title:'Growing',stage:'growing',image:'/achievements/soft-glass-growing.png',alt:'The same opalescent glass bud opening into a small rounded cup'},
  {hours:75,title:'Blossoming',stage:'blossoming',image:'/achievements/soft-glass-blossoming.png',alt:'The same soft iridescent glass flower blossoming into a rounded cup'},
  {hours:100,title:'In full bloom',stage:'full-bloom',image:'/achievements/soft-glass-full-bloom.png',alt:'The same pink-lavender opalescent glass flower fully open, with delicate glowing stamens'}
];
export function nextMilestone(total){return milestones.find(m=>m.hours>total)||null}
export function unlockedMilestones(before,after){return milestones.filter(m=>before<m.hours&&after>=m.hours)}
export function dayStatus(date,entries,student,settings,reference=new Date()){
  const own=entries.filter(e=>e.student===student);
  if(own.some(e=>e.date===date))return 'logged';
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(reference).map(p=>[p.type,p.value]));
  const today=`${parts.year}-${parts.month}-${parts.day}`;
  const weekday=new Date(date+'T12:00:00Z').getUTCDay();
  const holidays=settings.holidays.split(',').map(s=>s.trim());
  const total=totalFor(own.filter(e=>e.date<=date),student);
  if(date>today||!settings.start||!settings.end||date<settings.start||date>settings.end||!settings.days.includes(weekday)||holidays.includes(date)||total>=100)return 'none';
  if(date===today&&`${parts.hour}:${parts.minute}`<settings.time)return 'expected';
  return 'missing';
}
