import {redirect} from 'next/navigation';
import DemoPreview from '../src/DemoPreview';
import {isDemoEnabled} from '../src/runtime.mjs';

export default function Page(){
  if(!isDemoEnabled(process.env.NODE_ENV,process.env.NEXT_PUBLIC_ENABLE_DEMO))redirect('/sign-in');
  return <DemoPreview/>;
}
