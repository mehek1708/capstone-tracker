import {redirect,notFound} from 'next/navigation';
import {validSemesterId,semesterQuery} from '../../../src/semester-links.mjs';
export default async function Page({params}:{params:Promise<{semesterId:string}>}){
 const id=validSemesterId((await params).semesterId);if(!id)notFound();
 redirect('/account'+semesterQuery(id));
}
