export type Entry={id:string;student:string;date:string;start:string;end:string;description:string;comments:string};
export const students=[
  {id:'s1',name:'Alex Morgan',email:'alex.morgan@example.edu',number:'DEMO-1001',course:'EDUC 410',initials:'AM'},
  {id:'s2',name:'Jordan Lee',email:'jordan.lee@example.edu',number:'DEMO-1002',course:'EDUC 410',initials:'JL'},
  {id:'s3',name:'Riley Chen',email:'riley.chen@example.edu',number:'DEMO-1003',course:'EDUC 420',initials:'RC'},
  {id:'s4',name:'Taylor Brooks',email:'taylor.brooks@example.edu',number:'DEMO-1004',course:'EDUC 420',initials:'TB'},
  {id:'s5',name:'Sam Rivera',email:'sam.rivera@example.edu',number:'DEMO-1005',course:'EDUC 410',initials:'SR'}
];
export function makeDemoEntries(reference=new Date()):Entry[]{
  const date=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(reference);
  const base=new Date(date+'T12:00:00Z');
  const workdays:string[]=[];
  for(let n=0;workdays.length<22;n++){const d=new Date(base);d.setUTCDate(d.getUTCDate()-n);if(d.getUTCDay()>0&&d.getUTCDay()<6)workdays.push(d.toISOString().slice(0,10))}
  const lengths=[10,7,16,4,0];
  const descriptions=['Supported small-group reading and literacy centers','Observed differentiated instruction and reflected on teaching strategies','Prepared a science lesson and assisted with classroom activities','Led a guided mathematics practice session','Supported student learning assessments and lesson planning'];
  return students.flatMap((student,i)=>Array.from({length:lengths[i]},(_,j)=>({id:`demo-${student.id}-${j}`,student:student.id,date:workdays[j+(i===1||i===3?1:0)+(i===1&&j>=2?1:0)],start:'08:00',end:i===0?(j===0?'12:30':j%2===0?'15:00':'14:00'):i===2?'14:30':i===1?'14:00':'13:30',description:descriptions[(j+i)%descriptions.length],comments:j===0?'Reflected on classroom engagement with the mentor teacher.':''})));
}
export const seed:Entry[]=makeDemoEntries();
