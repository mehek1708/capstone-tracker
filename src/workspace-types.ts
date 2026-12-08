import type {Entry} from './data';
import type {Schedule} from './StudentDashboard';
export type StudentRecord={id:string;name:string;email:string;number:string;course:string;initials:string;courseName?:string};
export type SemesterRecord={id:string;name:string;starts:string;ends:string;goal:number;course_code?:string;course_name?:string};
export type LiveSnapshot={userId:string;role:'student'|'supervisor';email:string;profile:any;semesters:SemesterRecord[];semester:SemesterRecord|null;students:StudentRecord[];availableStudents:StudentRecord[];entries:Entry[];settings:Schedule;registrationOpen:boolean;audit:{id:string;entry_id:string;changed_at:string;reason:string;old_record:any;new_record:any}[]};
export type LiveAdapter={snapshot:LiveSnapshot;saveEntry:(row:Entry,reason?:string)=>Promise<Entry[]>;claimAchievement:()=>Promise<{hours:number;title:string}|null>;refresh:()=>Promise<void>;selectSemester:(id:string)=>Promise<void>};
