'use client';
import dynamic from 'next/dynamic';

// Demo records and the reference day belong to this browser. Do not generate a
// second, potentially different snapshot on the server (especially at midnight).
const DemoDashboard=dynamic(()=>import('./DemoDashboard'),{
 ssr:false,
 loading:()=> <main className="welcome" aria-busy="true"><section className="card" role="status"><h1>Capstone.</h1><p>Preparing your workspace…</p></section></main>
});
export default function DemoPreview(){return <DemoDashboard/>}
