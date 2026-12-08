import Image from 'next/image';
import {milestones} from './domain.mjs';

export default function AchievementFlower({hours,className=''}:{hours:number;className?:string}){
  const milestone=milestones.find(m=>m.hours===hours)||milestones[0];
  return <Image src={milestone.image} alt={milestone.alt} width={600} height={600}
    sizes="(max-width: 650px) 40vw, (max-width: 950px) 25vw, 260px"
    className={`achievement-flower flower-${milestone.stage} ${className}`}/>;
}
