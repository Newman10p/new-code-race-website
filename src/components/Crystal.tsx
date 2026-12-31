import { useEffect, useState } from "react";
import { CalendarDays, Pause, Play, ArrowDown, ArrowUpRight, ArrowRight, CodeXml, Trophy, UsersRound } from "lucide-react";
import { Link } from "../lib/router";
import Globe from "./Globe";
import "./landing.css";

export default function Crystal(){
  const [still,pause]=useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches ||
    Boolean((navigator as Navigator & {connection?: { saveData?: boolean }}).connection?.saveData));
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => pause(media.matches);
    media.addEventListener("change", changed);
    return () => media.removeEventListener("change", changed);
  }, []);
  return <section className={'crystal '+(still?'still':'')}>
    <Globe/>
    <div className="heroCopy">
      <div className="hero-kicker"><i/>Inter-school coding competition</div>
      <h1 aria-label="CodeQuest"><span data-decode="" aria-hidden="true">Code</span><span data-decode="" aria-hidden="true">Quest</span></h1>
      <p>Solve daily coding challenges, enter live rounds and put your school on the leaderboard.</p>
      <div className="heroLinks">
        <Link to="/dashboard/user">Get started <ArrowRight size={20}/></Link>
        <Link to="/timeline"><CalendarDays size={18}/>View timeline</Link>
      </div>
    </div>
    <button className="scrollcue" onClick={()=>document.getElementById('explore')?.scrollIntoView({behavior:still?'instant':'smooth'})}>
      <ArrowDown size={17}/> Scroll to explore
    </button>
    <button className="motion" aria-label={still?'Play animation':'Pause animation'} onClick={()=>pause(!still)}>{still?<Play size={15}/>:<Pause size={15}/>}</button>
  </section>;
}

const choices=[
  [CodeXml,'Daily practice','Solve today’s problem in the code editor.','/dashboard/user/daily-practice','blueprint'],
  [Trophy,'Competitions','Pick a round and enter the waiting room.','/dashboard/user/competitions','medallion'],
  [UsersRound,'Student Hub','Find a teammate or start a coding battle.','/hub/feed','arena']
] as const;
export function Explore(){
  return <section id="explore" className="explore">
    <div className="mono-label" data-decode="">Inside CodeQuest</div><h2>Choose your next challenge.</h2>
    {choices.map(([Icon,name,info,path,img],i)=><Link className="slice" to={path} key={name} style={{top:98+62*i}}>
      <img loading="lazy" src={'./images/gallery/'+img+'.jpg'} alt=""/>
      <Icon/><div><h3>{name}</h3><p>{info}</p></div><ArrowUpRight/>
    </Link>)}
  </section>;
}
