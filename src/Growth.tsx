import {useId} from 'react';
import Image from 'next/image';
export function Growth({stage='plant',className=''}:{stage?:string;className?:string}){
  const id=useId().replace(/:/g,'');
  if(stage==='flower')return <LavenderLily className={className}/>;
  return <svg className={`growth-art ${className}`} viewBox="0 0 180 190" fill="none" aria-hidden="true"><defs><linearGradient id={id+'leaf'} x1="30" y1="30" x2="140" y2="150" gradientUnits="userSpaceOnUse"><stop stopColor="var(--leaf-light)"/><stop offset="1" stopColor="var(--leaf-deep)"/></linearGradient><linearGradient id={id+'pot'} x1="50" y1="130" x2="120" y2="190" gradientUnits="userSpaceOnUse"><stop stopColor="var(--petal-light)"/><stop offset="1" stopColor="var(--petal-deep)"/></linearGradient><linearGradient id={id+'flower'} x1="70" y1="20" x2="115" y2="90" gradientUnits="userSpaceOnUse"><stop stopColor="var(--petal-light)"/><stop offset="1" stopColor="var(--petal-deep)"/></linearGradient></defs>
  <ellipse cx="90" cy="178" rx="48" ry="7" fill="var(--botanical-shadow)"/>
  {stage==='graduate'?<g><path d="M32 73 90 46l58 27-58 28-58-28Z" fill={`url(#${id}pot)`}/><path d="M52 88v29c25 19 51 19 76 0V88L90 106 52 88Z" fill="var(--petal-deep)"/><path d="M147 75v47" stroke="var(--leaf-deep)" strokeWidth="3"/><path d="m141 122 6-10 6 10v15h-12v-15Z" fill="var(--leaf-deep)"/><path d="M61 150c17-15 41-15 58 0" stroke="var(--leaf-deep)" strokeWidth="3" strokeLinecap="round"/><path d="m83 144 7 13 8-13" stroke="var(--leaf-deep)" strokeWidth="3" strokeLinecap="round"/></g>:<g>
  <path d={stage==='seedling'?'M90 151V100':'M90 153V55'} stroke="var(--leaf-deep)" strokeWidth="3" strokeLinecap="round"/>
  <path d="M89 129C58 132 42 112 43 90c29-1 48 15 46 39Z" fill={`url(#${id}leaf)`}/><path d="M91 109c32 1 49-20 46-44-30 0-49 19-46 44Z" fill={`url(#${id}leaf)`}/>
  {stage!=='seedling'&&<><path d="M88 87C64 89 50 72 53 51c23 1 38 17 35 36Z" fill={`url(#${id}leaf)`}/><path d="M92 61c20 0 30-16 27-34-21 2-31 15-27 34Z" fill={`url(#${id}leaf)`}/><path d="m88 125-31-23m36 4 30-28m-35 7L64 63" stroke="var(--leaf-vein)" strokeWidth="1.2" strokeLinecap="round"/></>}

  <path d="M58 145h64l-7 27c-1 7-10 11-25 11s-24-4-25-11l-7-27Z" fill={`url(#${id}pot)`}/><rect x="54" y="140" width="72" height="11" rx="5.5" fill="var(--petal-light)"/><path d="M70 158h40" stroke="var(--petal-light)" strokeWidth="2" opacity=".5" strokeLinecap="round"/></g>}
  <path d="m144 35 2-7 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="var(--petal-deep)" opacity=".8"/><circle cx="35" cy="57" r="2.5" fill="var(--leaf-light)"/>
  </svg>
}
export function BotanicalBanner(){return <div className="banner-botanical" aria-hidden="true"><span className="botanical-halo"/><Image src="/artwork/welcome-glass-flower.png" alt="" width={600} height={600} sizes="(max-width: 650px) 145px, (max-width: 1100px) 190px, 230px" className="banner-achievement-flower"/></div>}

// A scalable, original interpretation of the reference's pearlescent lavender lily.
export function LavenderLily({className=''}:{className?:string}){
  const id=useId().replace(/:/g,'');
  return <svg className={`growth-art lavender-lily ${className}`} viewBox="0 0 180 190" fill="none" aria-hidden="true"><defs>
    <radialGradient id={id+'petal'} cx=".28" cy=".16" r=".9"><stop stopColor="#FAF8FF"/><stop offset=".23" stopColor="#D8D2FF"/><stop offset=".55" stopColor="#A99BF0"/><stop offset=".8" stopColor="#847FE1"/><stop offset="1" stopColor="#C4BBFB"/></radialGradient>
    <linearGradient id={id+'fold'} x1="0" y1="-57" x2="16" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFFFF" stopOpacity=".95"/><stop offset=".4" stopColor="#E1DAFF" stopOpacity=".7"/><stop offset="1" stopColor="#7162D0" stopOpacity=".15"/></linearGradient>
    <radialGradient id={id+'heart'}><stop stopColor="#FFFFFF"/><stop offset=".42" stopColor="#EEE8FF"/><stop offset="1" stopColor="#B4A7F2" stopOpacity="0"/></radialGradient>
    <filter id={id+'shadow'} x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="5" stdDeviation="3" floodColor="#8171C5" floodOpacity=".22"/></filter>
  </defs><ellipse cx="90" cy="168" rx="47" ry="6" fill="var(--botanical-shadow)"/><g transform="translate(90 96)" filter={`url(#${id}shadow)`}>
    {[0,60,120,180,240,300].map((angle,i)=><g key={angle} transform={`rotate(${angle}) ${i%2?'scale(.93 1)':''}`}><path d="M0 7C-11-4-34-22-24-43-20-53-7-60 0-73 7-60 22-56 27-43 37-20 12-2 0 7Z" fill={`url(#${id}petal)`} stroke="#E3DCFF" strokeWidth=".7"/><path d="M0-71C-6-47 10-25 0 5 17-17 18-43 0-71Z" fill={`url(#${id}fold)`}/><path d="M0 3C-2-24-8-43 0-68" stroke="#F7F2FF" strokeWidth="1" opacity=".8"/><path d="M-18-41C-23-29-17-20-10-15" stroke="white" strokeWidth="2.3" strokeLinecap="round" opacity=".65"/></g>)}
    <circle r="24" fill={`url(#${id}heart)`}/><g stroke="#F9F7FF" strokeWidth="1.5" strokeLinecap="round">{[-23,-14,-5,5,14,23].map((x,i)=><g key={x}><path d={`M0 6Q${x*.35} -9 ${x} ${-24-Math.sin(i)*6}`}/><ellipse cx={x} cy={-24-Math.sin(i)*6} rx="2" ry="3.3" fill="#FFFDF4" strokeWidth=".5"/></g>)}</g><circle cy="5" r="5" fill="#F3ECFF"/></g><path d="m151 43 2-6 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#C3B6EF"/><circle cx="31" cy="142" r="2.5" fill="#B8CEF4"/></svg>
}
